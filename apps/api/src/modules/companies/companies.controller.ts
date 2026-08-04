import type { Request, Response, NextFunction } from 'express';
import { CompaniesService } from './companies.service.js';
import { AppError } from '../../lib/app-error.js';

const companiesService = new CompaniesService();

export class CompaniesController {
  async getMe(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.tenantPrisma) {
        throw AppError.unauthorized('No tenant context established');
      }

      const company = await companiesService.getMe(req.tenantPrisma);

      res.status(200).json({
        success: true,
        data: {
          id: company.id,
          name: company.name,
          slug: company.slug,
          logo: company.logo,
          primaryColor: company.primaryColor,
          timezone: company.timezone,
          createdAt: company.createdAt,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async updateMe(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.tenantPrisma) {
        throw AppError.unauthorized('No tenant context established');
      }

      const company = await companiesService.updateMe(req.body, req.tenantPrisma);

      res.status(200).json({
        success: true,
        data: {
          id: company.id,
          name: company.name,
          slug: company.slug,
          logo: company.logo,
          primaryColor: company.primaryColor,
          timezone: company.timezone,
          createdAt: company.createdAt,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}
