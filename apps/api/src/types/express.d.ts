import { TenantPrismaClient } from '../lib/tenant-db.js';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        email: string;
        companyId: number;
        branchIds: number[];
        permissions: string[];
        isOwner: boolean;
      };
      tenantPrisma?: TenantPrismaClient;
    }
  }
}
