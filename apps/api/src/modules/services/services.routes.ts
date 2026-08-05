import { Router } from 'express';
import { ServicesController } from './services.controller.js';
import { requireAuth, requirePermissions } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import {
  createCategorySchema,
  updateCategorySchema,
  createServiceSchema,
  updateServiceSchema,
  stylistServiceOverrideSchema,
} from '@sloon/types';

export const servicesRouter: Router = Router();
const controller = new ServicesController();

// ─── Service Category Routes ────────────────────────────────────────────────

// GET /categories
servicesRouter.get(
  '/categories',
  requireAuth,
  requirePermissions('services:read'),
  controller.listCategories,
);

// POST /categories
servicesRouter.post(
  '/categories',
  requireAuth,
  requirePermissions('services:create'),
  validate(createCategorySchema),
  controller.createCategory,
);

// PATCH /categories/:id
servicesRouter.patch(
  '/categories/:id',
  requireAuth,
  requirePermissions('services:update'),
  validate(updateCategorySchema),
  controller.updateCategory,
);

// DELETE /categories/:id
servicesRouter.delete(
  '/categories/:id',
  requireAuth,
  requirePermissions('services:delete'),
  controller.deleteCategory,
);

// ─── Service Routes ─────────────────────────────────────────────────────────

// GET /services
servicesRouter.get(
  '/services',
  requireAuth,
  requirePermissions('services:read'),
  controller.listServices,
);

// GET /services/:id
servicesRouter.get(
  '/services/:id',
  requireAuth,
  requirePermissions('services:read'),
  controller.getService,
);

// POST /services
servicesRouter.post(
  '/services',
  requireAuth,
  requirePermissions('services:create'),
  validate(createServiceSchema),
  controller.createService,
);

// PATCH /services/:id
servicesRouter.patch(
  '/services/:id',
  requireAuth,
  requirePermissions('services:update'),
  validate(updateServiceSchema),
  controller.updateService,
);

// DELETE /services/:id (soft-delete)
servicesRouter.delete(
  '/services/:id',
  requireAuth,
  requirePermissions('services:delete'),
  controller.deleteService,
);

// ─── Stylist Override Routes ────────────────────────────────────────────────

// GET /services/:id/stylist-overrides
servicesRouter.get(
  '/services/:id/stylist-overrides',
  requireAuth,
  requirePermissions('services:read'),
  controller.listStylistOverrides,
);

// POST /services/:id/stylist-overrides (upsert)
servicesRouter.post(
  '/services/:id/stylist-overrides',
  requireAuth,
  requirePermissions('services:update'),
  validate(stylistServiceOverrideSchema),
  controller.upsertStylistOverride,
);

// DELETE /services/:id/stylist-overrides/:stylistId
servicesRouter.delete(
  '/services/:id/stylist-overrides/:stylistId',
  requireAuth,
  requirePermissions('services:update'),
  controller.removeStylistOverride,
);
