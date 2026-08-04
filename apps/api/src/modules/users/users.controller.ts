import type { Request, Response, NextFunction } from 'express';
import { UsersService } from './users.service.js';

const usersService = new UsersService();

export class UsersController {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const { branchId, search, isActive, page, limit } = req.query as Record<string, string>;

      const result = await usersService.list(req.user!.companyId, {
        branchId: branchId ? Number(branchId) : undefined,
        search,
        isActive: isActive !== undefined ? isActive === 'true' : undefined,
        page: page ? Number(page) : 1,
        limit: limit ? Number(limit) : 25,
      });

      res.json({
        success: true,
        data: result.users,
        meta: { page: result.page, limit: result.limit, total: result.total },
      });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await usersService.getById(req.user!.companyId, Number(req.params.id));
      res.json({ success: true, data: user });
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await usersService.create(req.user!.companyId, req.body, req.user!.id);
      res.status(201).json({ success: true, data: user });
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await usersService.update(
        req.user!.companyId,
        Number(req.params.id),
        req.body,
        req.user!.id,
      );
      res.json({ success: true, data: user });
    } catch (error) {
      next(error);
    }
  }

  async deactivate(req: Request, res: Response, next: NextFunction) {
    try {
      await usersService.deactivate(req.user!.companyId, Number(req.params.id), req.user!.id);
      res.json({ success: true, data: { message: 'Employee deactivated successfully' } });
    } catch (error) {
      next(error);
    }
  }
}
