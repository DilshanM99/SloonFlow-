import { Router } from 'express';
import { UsersController } from './users.controller.js';
import { requireAuth, requirePermissions } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { createUserSchema, updateUserSchema } from '@sloon/types';

export const usersRouter: Router = Router();
const controller = new UsersController();

// GET /users — list all employees (filtered by branch, search, isActive)
usersRouter.get('/', requireAuth, requirePermissions('users:read'), controller.list);

// GET /users/:id — get a single employee
usersRouter.get('/:id', requireAuth, requirePermissions('users:read'), controller.getById);

// POST /users — create a new employee
usersRouter.post(
  '/',
  requireAuth,
  requirePermissions('users:create'),
  validate(createUserSchema),
  controller.create,
);

// PATCH /users/:id — update an employee
usersRouter.patch(
  '/:id',
  requireAuth,
  requirePermissions('users:update'),
  validate(updateUserSchema),
  controller.update,
);

// DELETE /users/:id — soft-deactivate an employee
usersRouter.delete('/:id', requireAuth, requirePermissions('users:delete'), controller.deactivate);
