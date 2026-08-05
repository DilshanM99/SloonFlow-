import type { Request, Response, NextFunction } from 'express';
import { ServicesService } from './services.service.js';

const servicesService = new ServicesService();

export class ServicesController {
  // ─── Service Category Actions ─────────────────────────────────────────────

  async listCategories(req: Request, res: Response, next: NextFunction) {
    try {
      const categories = await servicesService.listCategories(req.user!.companyId);
      res.json({ success: true, data: categories });
    } catch (error) {
      next(error);
    }
  }

  async createCategory(req: Request, res: Response, next: NextFunction) {
    try {
      const category = await servicesService.createCategory(
        req.user!.companyId,
        req.body,
        req.user!.id,
      );
      res.status(201).json({ success: true, data: category });
    } catch (error) {
      next(error);
    }
  }

  async updateCategory(req: Request, res: Response, next: NextFunction) {
    try {
      const category = await servicesService.updateCategory(
        req.user!.companyId,
        Number(req.params.id),
        req.body,
        req.user!.id,
      );
      res.json({ success: true, data: category });
    } catch (error) {
      next(error);
    }
  }

  async deleteCategory(req: Request, res: Response, next: NextFunction) {
    try {
      await servicesService.deleteCategory(req.user!.companyId, Number(req.params.id));
      res.json({ success: true, data: { message: 'Category deleted successfully' } });
    } catch (error) {
      next(error);
    }
  }

  // ─── Service Actions ──────────────────────────────────────────────────────

  async listServices(req: Request, res: Response, next: NextFunction) {
    try {
      const categoryId = req.query.categoryId ? Number(req.query.categoryId) : undefined;
      const isActive =
        req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined;

      const services = await servicesService.listServices(req.user!.companyId, {
        categoryId,
        isActive,
      });
      res.json({ success: true, data: services });
    } catch (error) {
      next(error);
    }
  }

  async getService(req: Request, res: Response, next: NextFunction) {
    try {
      const service = await servicesService.getService(
        req.user!.companyId,
        Number(req.params.id),
      );
      res.json({ success: true, data: service });
    } catch (error) {
      next(error);
    }
  }

  async createService(req: Request, res: Response, next: NextFunction) {
    try {
      const service = await servicesService.createService(
        req.user!.companyId,
        req.body,
        req.user!.id,
      );
      res.status(201).json({ success: true, data: service });
    } catch (error) {
      next(error);
    }
  }

  async updateService(req: Request, res: Response, next: NextFunction) {
    try {
      const service = await servicesService.updateService(
        req.user!.companyId,
        Number(req.params.id),
        req.body,
        req.user!.id,
      );
      res.json({ success: true, data: service });
    } catch (error) {
      next(error);
    }
  }

  async deleteService(req: Request, res: Response, next: NextFunction) {
    try {
      await servicesService.deleteService(req.user!.companyId, Number(req.params.id));
      res.json({ success: true, data: { message: 'Service deactivated successfully' } });
    } catch (error) {
      next(error);
    }
  }

  // ─── Stylist Override Actions ─────────────────────────────────────────────

  async listStylistOverrides(req: Request, res: Response, next: NextFunction) {
    try {
      const overrides = await servicesService.listStylistOverrides(
        req.user!.companyId,
        Number(req.params.id),
      );
      res.json({ success: true, data: overrides });
    } catch (error) {
      next(error);
    }
  }

  async upsertStylistOverride(req: Request, res: Response, next: NextFunction) {
    try {
      const override = await servicesService.upsertStylistOverride(
        req.user!.companyId,
        Number(req.params.id),
        req.body,
      );
      res.json({ success: true, data: override });
    } catch (error) {
      next(error);
    }
  }

  async removeStylistOverride(req: Request, res: Response, next: NextFunction) {
    try {
      await servicesService.removeStylistOverride(
        req.user!.companyId,
        Number(req.params.id),
        Number(req.params.stylistId),
      );
      res.json({ success: true, data: { message: 'Stylist override removed successfully' } });
    } catch (error) {
      next(error);
    }
  }
}
