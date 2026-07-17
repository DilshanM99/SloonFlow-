import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { db } from '@sloon/db';
import { AppError } from '../lib/app-error.js';
import { hasPermission } from '@sloon/types';
import type { Permission } from '@sloon/types';

interface TokenPayload {
  userId: number;
  companyId: number;
  branchIds: number[];
  email: string;
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw AppError.unauthorized('Authentication required');
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      throw AppError.unauthorized('Invalid authentication token');
    }

    let payload: TokenPayload;
    try {
      payload = jwt.verify(
        token,
        process.env.JWT_ACCESS_SECRET || 'change-me-in-production-32-chars-min'
      ) as TokenPayload;
    } catch (err: any) {
      if (err.name === 'TokenExpiredError') {
        throw new AppError('UNAUTHORIZED', 401, 'Access token has expired');
      }
      throw AppError.unauthorized('Invalid or corrupted access token');
    }

    // Retrieve full user permissions and active status
    const user = await db.user.findFirst({
      where: { id: payload.userId, companyId: payload.companyId },
      include: {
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
      throw AppError.unauthorized('User account is inactive or does not exist');
    }

    // Extract raw permission strings
    const permissionsSet = new Set<string>();
    for (const userRole of user.userRoles) {
      for (const rolePerm of userRole.role.rolePermissions) {
        permissionsSet.add(rolePerm.permission.action);
      }
    }
    const permissions = Array.from(permissionsSet);

    // Save to request context
    req.user = {
      id: user.id,
      email: user.email,
      companyId: user.companyId,
      branchIds: payload.branchIds,
      permissions,
      isOwner: user.isOwner,
    };

    next();
  } catch (error) {
    next(error);
  }
}

export function requirePermissions(requiredPermission: Permission) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      next(AppError.unauthorized());
      return;
    }

    // Owner role always bypassed or has '*'
    if (req.user.isOwner || hasPermission(req.user.permissions, requiredPermission)) {
      next();
      return;
    }

    next(AppError.forbidden(`Missing required permission: ${requiredPermission}`));
  };
}

export function requireOwner(req: Request, _res: Response, next: NextFunction) {
  if (!req.user) {
    next(AppError.unauthorized());
    return;
  }

  if (!req.user.isOwner) {
    next(AppError.forbidden('Only owners are allowed to perform this action'));
    return;
  }

  next();
}
