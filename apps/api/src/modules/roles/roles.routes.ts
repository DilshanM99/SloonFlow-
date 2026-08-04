import { Router } from 'express';
import { RolesController } from './roles.controller.js';
import { requireAuth, requirePermissions, requireOwner } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { createRoleSchema, updateRoleSchema } from '@sloon/types';

export const rolesRouter: Router = Router();
const controller = new RolesController();

// GET /roles — list all roles with their permissions
rolesRouter.get('/', requireAuth, requirePermissions('roles:read'), controller.list);

// POST /roles — create a new role
rolesRouter.post(
  '/',
  requireAuth,
  requirePermissions('roles:create'),
  validate(createRoleSchema),
  controller.create,
);

// PATCH /roles/:id — update role name or permissions
rolesRouter.patch(
  '/:id',
  requireAuth,
  requirePermissions('roles:update'),
  validate(updateRoleSchema),
  controller.update,
);

// DELETE /roles/:id — delete a role (owner-only, system roles and assigned roles are protected)
rolesRouter.delete('/:id', requireAuth, requireOwner, controller.delete);
