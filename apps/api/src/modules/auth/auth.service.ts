import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '@sloon/db';
import { AppError } from '../../lib/app-error.js';
import type { RegisterInput, LoginInput } from '@sloon/types';

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'change-me-in-production-32-chars-min';
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'change-me-in-production-32-chars-min';
const ACCESS_EXPIRY = process.env.JWT_ACCESS_EXPIRES_IN || '15m';
const REFRESH_EXPIRY = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

function createAccessToken(payload: {
  userId: number;
  companyId: number;
  branchIds: number[];
  email: string;
}): string {
  return jwt.sign(payload, ACCESS_SECRET, { expiresIn: ACCESS_EXPIRY as any });
}

function createRefreshToken(payload: { userId: number }): string {
  return jwt.sign(payload, REFRESH_SECRET, { expiresIn: REFRESH_EXPIRY as any });
}


export class AuthService {
  async register(data: RegisterInput) {
    // 1. Check if email is already taken
    const existingUser = await db.user.findFirst({
      where: { email: data.email },
    });
    if (existingUser) {
      throw AppError.conflict('Email is already registered');
    }

    // 2. Check if company slug is already taken
    const existingCompany = await db.company.findUnique({
      where: { slug: data.companySlug },
    });
    if (existingCompany) {
      throw AppError.conflict('Company slug is already taken');
    }

    // 3. Create company, branch, roles, permissions, user in a transaction
    const result = await db.$transaction(async (tx) => {
      // Create company
      const company = await tx.company.create({
        data: {
          name: data.companyName,
          slug: data.companySlug,
          timezone: data.timezone,
        },
      });

      // Create main branch
      const branch = await tx.branch.create({
        data: {
          companyId: company.id,
          name: 'Main Branch',
          timezone: data.timezone,
        },
      });

      // Find or create global permission catalog
      const permissionsList = [
        { action: '*', description: 'Super Admin - All Permissions', category: 'admin' },
        { action: 'bookings:create', description: 'Create bookings', category: 'bookings' },
        { action: 'bookings:read-own', description: 'View own bookings', category: 'bookings' },
        { action: 'bookings:read-all', description: 'View all bookings', category: 'bookings' },
        { action: 'bookings:update', description: 'Update booking status', category: 'bookings' },
        { action: 'bookings:delete', description: 'Cancel/delete bookings', category: 'bookings' },
        { action: 'users:read', description: 'View employees', category: 'users' },
        { action: 'shifts:read', description: 'View shifts', category: 'shifts' },
        { action: 'services:read', description: 'View services', category: 'services' },
      ];

      const permMap: Record<string, number> = {};
      for (const perm of permissionsList) {
        const dbPerm = await tx.permission.upsert({
          where: { action: perm.action },
          update: {},
          create: perm,
        });
        permMap[perm.action] = dbPerm.id;
      }

      // Create owner role
      const ownerRole = await tx.role.create({
        data: {
          companyId: company.id,
          name: 'Owner',
          isSystem: true,
        },
      });

      // Link owner role to '*' permission
      await tx.rolePermission.create({
        data: {
          roleId: ownerRole.id,
          permissionId: permMap['*'],
        },
      });

      // Create stylist role
      const stylistRole = await tx.role.create({
        data: {
          companyId: company.id,
          name: 'Stylist',
          isSystem: true,
        },
      });

      // Link stylist role to standard permissions
      const stylistPerms = ['bookings:read-own', 'bookings:create', 'shifts:read', 'services:read'];
      for (const action of stylistPerms) {
        await tx.rolePermission.create({
          data: {
            roleId: stylistRole.id,
            permissionId: permMap[action],
          },
        });
      }

      // Hash password and create User
      const passwordHash = await bcrypt.hash(data.password, 12);
      const user = await tx.user.create({
        data: {
          companyId: company.id,
          email: data.email,
          passwordHash,
          firstName: data.firstName,
          lastName: data.lastName,
          isOwner: true,
        },
      });

      // Link user to Owner Role
      await tx.userRole.create({
        data: {
          userId: user.id,
          roleId: ownerRole.id,
        },
      });

      // Link user to Main Branch
      await tx.userBranch.create({
        data: {
          companyId: company.id,
          userId: user.id,
          branchId: branch.id,
        },
      });

      return { company, user, branchId: branch.id };
    });

    // 4. Issue tokens
    const accessToken = createAccessToken({
      userId: result.user.id,
      companyId: result.company.id,
      branchIds: [result.branchId],
      email: result.user.email,
    });

    const refreshTokenString = createRefreshToken({ userId: result.user.id });
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    await db.refreshToken.create({
      data: {
        userId: result.user.id,
        token: refreshTokenString,
        expiresAt,
      },
    });

    return {
      user: {
        id: result.user.id,
        email: result.user.email,
        firstName: result.user.firstName,
        lastName: result.user.lastName,
        isOwner: result.user.isOwner,
      },
      company: {
        id: result.company.id,
        name: result.company.name,
        slug: result.company.slug,
      },
      accessToken,
      refreshToken: refreshTokenString,
    };
  }

  async login(data: LoginInput) {
    // 1. Fetch user by email
    const user = await db.user.findFirst({
      where: { email: data.email },
      include: {
        company: true,
        branches: true,
        userRoles: {
          include: {
            role: {
              include: {
                rolePermissions: {
                  include: {
                    permission: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!user || !user.isActive) {
      throw AppError.unauthorized('Invalid email or password');
    }

    // 2. Validate password
    const isPasswordValid = await bcrypt.compare(data.password, user.passwordHash);
    if (!isPasswordValid) {
      throw AppError.unauthorized('Invalid email or password');
    }

    // 3. Extract role permissions and branch ids
    const branchIds = user.branches.map((b) => b.branchId);
    const permissionsSet = new Set<string>();
    for (const userRole of user.userRoles) {
      for (const rolePerm of userRole.role.rolePermissions) {
        permissionsSet.add(rolePerm.permission.action);
      }
    }
    const permissions = Array.from(permissionsSet);

    // 4. Generate JWT tokens
    const accessToken = createAccessToken({
      userId: user.id,
      companyId: user.companyId,
      branchIds,
      email: user.email,
    });

    const refreshTokenString = createRefreshToken({ userId: user.id });
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    await db.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshTokenString,
        expiresAt,
      },
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        companyId: user.companyId,
        isOwner: user.isOwner,
      },
      company: {
        id: user.company.id,
        name: user.company.name,
        slug: user.company.slug,
        primaryColor: user.company.primaryColor,
      },
      permissions,
      accessToken,
      refreshToken: refreshTokenString,
    };
  }

  async refresh(refreshToken: string) {
    try {
      // 1. Verify Refresh Token structure
      const payload = jwt.verify(refreshToken, REFRESH_SECRET) as { userId: number };

      // 2. Find and check refresh token validity in db
      const storedToken = await db.refreshToken.findUnique({
        where: { token: refreshToken },
        include: {
          user: {
            include: {
              branches: true,
            },
          },
        },
      });

      if (!storedToken || storedToken.userId !== payload.userId || storedToken.expiresAt < new Date()) {
        if (storedToken) {
          await db.refreshToken.delete({ where: { id: storedToken.id } }).catch(() => {});
        }
        throw AppError.unauthorized('Session expired. Please log in again.');
      }

      const user = storedToken.user;
      if (!user.isActive) {
        throw AppError.unauthorized('User account has been deactivated');
      }

      // 3. Perform refresh token rotation (issue new tokens and invalidate old one)
      const branchIds = user.branches.map((b) => b.branchId);
      const accessToken = createAccessToken({
        userId: user.id,
        companyId: user.companyId,
        branchIds,
        email: user.email,
      });

      const newRefreshTokenString = createRefreshToken({ userId: user.id });
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

      await db.$transaction([
        db.refreshToken.delete({ where: { token: refreshToken } }),
        db.refreshToken.create({
          data: {
            userId: user.id,
            token: newRefreshTokenString,
            expiresAt,
          },
        }),
      ]);

      return {
        accessToken,
        refreshToken: newRefreshTokenString,
      };
    } catch (err: any) {
      if (err instanceof AppError) throw err;
      throw AppError.unauthorized('Invalid refresh token');
    }
  }

  async logout(refreshToken: string) {
    await db.refreshToken.delete({ where: { token: refreshToken } }).catch(() => {});
  }
}
