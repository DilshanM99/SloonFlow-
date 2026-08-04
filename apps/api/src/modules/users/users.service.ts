import bcrypt from 'bcryptjs';
import { db } from '@sloon/db';
import { AppError } from '../../lib/app-error.js';
import type { CreateUserInput, UpdateUserInput } from '@sloon/types';

export class UsersService {
  // ─── List employees ───────────────────────────────────────────────────────
  async list(
    companyId: number,
    query: { branchId?: number; search?: string; isActive?: boolean; page?: number; limit?: number },
  ) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 25;
    const skip = (page - 1) * limit;

    const where = {
      companyId,
      ...(query.isActive !== undefined && { isActive: query.isActive }),
      ...(query.branchId && {
        branches: { some: { branchId: query.branchId, companyId } },
      }),
      ...(query.search && {
        OR: [
          { firstName: { contains: query.search, mode: 'insensitive' as const } },
          { lastName: { contains: query.search, mode: 'insensitive' as const } },
          { email: { contains: query.search, mode: 'insensitive' as const } },
        ],
      }),
    };

    const [users, total] = await Promise.all([
      db.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          isActive: true,
          isOwner: true,
          createdAt: true,
          branches: {
            select: { branch: { select: { id: true, name: true } } },
          },
          userRoles: {
            select: { role: { select: { id: true, name: true } } },
          },
        },
      }),
      db.user.count({ where }),
    ]);

    return { users, total, page, limit };
  }

  // ─── Get single employee ──────────────────────────────────────────────────
  async getById(companyId: number, userId: number) {
    const user = await db.user.findFirst({
      where: { id: userId, companyId },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        isActive: true,
        isOwner: true,
        createdAt: true,
        branches: {
          select: { branch: { select: { id: true, name: true } } },
        },
        userRoles: {
          select: { role: { select: { id: true, name: true } } },
        },
      },
    });

    if (!user) throw AppError.notFound('Employee');
    return user;
  }

  // ─── Create employee ──────────────────────────────────────────────────────
  async create(companyId: number, data: CreateUserInput, createdBy: number) {
    // 1. Check email uniqueness within this company
    const existing = await db.user.findFirst({
      where: { companyId, email: data.email },
    });
    if (existing) throw AppError.conflict('An employee with this email already exists');

    // 2. Validate that all branchIds belong to this company
    const branches = await db.branch.findMany({
      where: { id: { in: data.branchIds }, companyId },
    });
    if (branches.length !== data.branchIds.length) {
      throw AppError.badRequest('One or more branch IDs are invalid');
    }

    // 3. Validate that all roleIds belong to this company
    const roles = await db.role.findMany({
      where: { id: { in: data.roleIds }, companyId },
    });
    if (roles.length !== data.roleIds.length) {
      throw AppError.badRequest('One or more role IDs are invalid');
    }

    // 4. Hash password
    const passwordHash = await bcrypt.hash(data.password, 12);

    // 5. Create user + branch assignments + role assignments atomically
    const user = await db.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          companyId,
          email: data.email,
          passwordHash,
          firstName: data.firstName,
          lastName: data.lastName,
          phone: data.phone,
          createdBy,
          updatedBy: createdBy,
          ...(data.createdAt && { createdAt: new Date(data.createdAt) }),
        },
      });

      // Create UserBranch join rows
      await tx.userBranch.createMany({
        data: data.branchIds.map((branchId) => ({
          companyId,
          userId: newUser.id,
          branchId,
        })),
      });

      // Create UserRole join rows
      await tx.userRole.createMany({
        data: data.roleIds.map((roleId) => ({
          userId: newUser.id,
          roleId,
        })),
      });

      return newUser;
    });

    return this.getById(companyId, user.id);
  }

  // ─── Update employee ──────────────────────────────────────────────────────
  async update(companyId: number, userId: number, data: UpdateUserInput, updatedBy: number) {
    // Ensure user exists in this company
    await this.getById(companyId, userId);

    await db.$transaction(async (tx) => {
      // Update scalar fields
      await tx.user.update({
        where: { id: userId },
        data: {
          ...(data.firstName && { firstName: data.firstName }),
          ...(data.lastName && { lastName: data.lastName }),
          ...(data.phone !== undefined && { phone: data.phone }),
          ...(data.isActive !== undefined && { isActive: data.isActive }),
          ...(data.createdAt && { createdAt: new Date(data.createdAt) }),
          updatedBy,
        },
      });

      // Replace branch assignments atomically if provided
      if (data.branchIds) {
        const branches = await tx.branch.findMany({
          where: { id: { in: data.branchIds }, companyId },
        });
        if (branches.length !== data.branchIds.length) {
          throw AppError.badRequest('One or more branch IDs are invalid');
        }
        await tx.userBranch.deleteMany({ where: { userId, companyId } });
        await tx.userBranch.createMany({
          data: data.branchIds.map((branchId) => ({ companyId, userId, branchId })),
        });
      }

      // Replace role assignments atomically if provided
      if (data.roleIds) {
        const roles = await tx.role.findMany({
          where: { id: { in: data.roleIds }, companyId },
        });
        if (roles.length !== data.roleIds.length) {
          throw AppError.badRequest('One or more role IDs are invalid');
        }
        await tx.userRole.deleteMany({ where: { userId } });
        await tx.userRole.createMany({
          data: data.roleIds.map((roleId) => ({ userId, roleId })),
        });
      }
    });

    return this.getById(companyId, userId);
  }

  // ─── Soft-delete (deactivate) employee ───────────────────────────────────
  // We NEVER hard-delete employees — historical bookings reference stylistId.
  async deactivate(companyId: number, userId: number, updatedBy: number) {
    const user = await this.getById(companyId, userId);

    // Guard: owners cannot deactivate themselves via this endpoint
    if (user.isOwner) {
      throw AppError.forbidden('Owner accounts cannot be deactivated from the employee panel');
    }

    await db.user.update({
      where: { id: userId },
      data: { isActive: false, updatedBy },
    });
  }
}
