import { db } from '@sloon/db';
import { AppError } from '../../lib/app-error.js';
import type { CreateRoleInput, UpdateRoleInput } from '@sloon/types';

export class RolesService {
  // ─── List roles for a company ─────────────────────────────────────────────
  async list(companyId: number) {
    const roles = await db.role.findMany({
      where: { companyId },
      orderBy: [{ isSystem: 'desc' }, { name: 'asc' }],
      include: {
        rolePermissions: {
          include: { permission: { select: { id: true, action: true, description: true, category: true } } },
        },
        _count: { select: { userRoles: true } },
      },
    });

    // Shape response: flatten permissions into an array of actions
    return roles.map((role) => ({
      id: role.id,
      name: role.name,
      isSystem: role.isSystem,
      userCount: role._count.userRoles,
      permissions: role.rolePermissions.map((rp) => rp.permission),
    }));
  }

  // ─── Create a role ────────────────────────────────────────────────────────
  async create(companyId: number, data: CreateRoleInput, createdBy: number) {
    // Prevent duplicate role names within a company
    const existing = await db.role.findFirst({
      where: { companyId, name: data.name },
    });
    if (existing) throw AppError.conflict(`A role named "${data.name}" already exists`);

    // Validate that all permissionIds are real permissions
    const permissions = await db.permission.findMany({
      where: { id: { in: data.permissionIds } },
    });
    if (permissions.length !== data.permissionIds.length) {
      throw AppError.badRequest('One or more permission IDs are invalid');
    }

    const role = await db.$transaction(async (tx) => {
      const newRole = await tx.role.create({
        data: { companyId, name: data.name, createdBy, updatedBy: createdBy },
      });

      await tx.rolePermission.createMany({
        data: data.permissionIds.map((permissionId) => ({
          roleId: newRole.id,
          permissionId,
        })),
      });

      return newRole;
    });

    return this.getById(companyId, role.id);
  }

  // ─── Get single role ──────────────────────────────────────────────────────
  async getById(companyId: number, roleId: number) {
    const role = await db.role.findFirst({
      where: { id: roleId, companyId },
      include: {
        rolePermissions: {
          include: { permission: { select: { id: true, action: true, description: true, category: true } } },
        },
        _count: { select: { userRoles: true } },
      },
    });

    if (!role) throw AppError.notFound('Role');

    return {
      id: role.id,
      name: role.name,
      isSystem: role.isSystem,
      userCount: role._count.userRoles,
      permissions: role.rolePermissions.map((rp) => rp.permission),
    };
  }

  // ─── Update a role ────────────────────────────────────────────────────────
  async update(companyId: number, roleId: number, data: UpdateRoleInput, updatedBy: number) {
    const role = await this.getById(companyId, roleId);

    // System roles cannot be renamed or have permissions changed
    if (role.isSystem) {
      throw AppError.forbidden('System roles cannot be modified');
    }

    await db.$transaction(async (tx) => {
      if (data.name) {
        await tx.role.update({
          where: { id: roleId },
          data: { name: data.name, updatedBy },
        });
      }

      // Replace permission set atomically if provided
      if (data.permissionIds) {
        const permissions = await tx.permission.findMany({
          where: { id: { in: data.permissionIds } },
        });
        if (permissions.length !== data.permissionIds.length) {
          throw AppError.badRequest('One or more permission IDs are invalid');
        }

        await tx.rolePermission.deleteMany({ where: { roleId } });
        await tx.rolePermission.createMany({
          data: data.permissionIds.map((permissionId) => ({ roleId, permissionId })),
        });
      }
    });

    return this.getById(companyId, roleId);
  }

  // ─── Delete a role ────────────────────────────────────────────────────────
  async delete(companyId: number, roleId: number) {
    const role = await this.getById(companyId, roleId);

    // System roles cannot be deleted
    if (role.isSystem) {
      throw AppError.forbidden('System roles cannot be deleted');
    }

    // Roles with active users cannot be deleted (use update to reassign users first)
    if (role.userCount > 0) {
      throw AppError.conflict(
        `Cannot delete role "${role.name}" — ${role.userCount} employee(s) are currently assigned to it. Reassign them first.`,
      );
    }

    await db.role.delete({ where: { id: roleId } });
  }
}
