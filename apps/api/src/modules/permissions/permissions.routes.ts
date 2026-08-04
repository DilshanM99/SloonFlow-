import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { db } from '@sloon/db';

export const permissionsRouter: Router = Router();

// GET /permissions — returns all permissions from the DB (with their IDs)
// Used by the frontend RoleForm to render checkboxes and map to permissionIds on submit.
permissionsRouter.get('/', requireAuth, async (_req, res, next) => {
  try {
    const permissions = await db.permission.findMany({
      orderBy: [{ category: 'asc' }, { action: 'asc' }],
    });
    res.json({ success: true, data: permissions });
  } catch (error) {
    next(error);
  }
});
