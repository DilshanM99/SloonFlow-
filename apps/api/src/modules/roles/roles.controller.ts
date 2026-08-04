import type { Request, Response, NextFunction } from 'express';
import { RolesService } from './roles.service.js';

const rolesService = new RolesService();

export class RolesController {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const roles = await rolesService.list(req.user!.companyId);
      res.json({ success: true, data: roles });
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const role = await rolesService.create(req.user!.companyId, req.body, req.user!.id);
      res.status(201).json({ success: true, data: role });
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const role = await rolesService.update(
        req.user!.companyId,
        Number(req.params.id),
        req.body,
        req.user!.id,
      );
      res.json({ success: true, data: role });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await rolesService.delete(req.user!.companyId, Number(req.params.id));
      res.json({ success: true, data: { message: 'Role deleted successfully' } });
    } catch (error) {
      next(error);
    }
  }
}
