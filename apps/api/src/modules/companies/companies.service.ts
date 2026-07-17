import { TenantPrismaClient } from '../../lib/tenant-db.js';
import { AppError } from '../../lib/app-error.js';
import type { UpdateCompanyInput } from '@sloon/types';

export class CompaniesService {
  async getMe(tenantPrisma: TenantPrismaClient) {
    const company = await tenantPrisma.company.findFirst();
    if (!company) {
      throw AppError.notFound('Company');
    }
    return company;
  }

  async updateMe(data: UpdateCompanyInput, tenantPrisma: TenantPrismaClient) {
    const company = await tenantPrisma.company.findFirst();
    if (!company) {
      throw AppError.notFound('Company');
    }

    const updated = await tenantPrisma.company.update({
      where: { id: company.id },
      data,
    });

    return updated;
  }
}
