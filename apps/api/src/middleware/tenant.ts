import type { Request, Response, NextFunction } from 'express';
import { AppError } from '../lib/app-error.js';
import { getTenantClient } from '../lib/tenant-db.js';

export function tenantScope(req: Request, _res: Response, next: NextFunction) {
  if (!req.user || !req.user.companyId) {
    next(AppError.unauthorized('No tenant context found in active session'));
    return;
  }

  // Create tenant-scoped db client mapping the current companyId and userId
  req.tenantPrisma = getTenantClient(req.user.companyId, req.user.id);

  next();
}
