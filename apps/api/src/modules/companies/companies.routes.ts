import { Router } from 'express';
import { CompaniesController } from './companies.controller.js';
import { requireAuth } from '../../middleware/auth.js';
import { tenantScope } from '../../middleware/tenant.js';
import { validate } from '../../middleware/validate.js';
import { updateCompanySchema } from '@sloon/types';

export const companyRouter: Router = Router();
const controller = new CompaniesController();

companyRouter.get('/me', requireAuth, tenantScope, controller.getMe);
companyRouter.patch(
  '/me',
  requireAuth,
  tenantScope,
  validate(updateCompanySchema),
  controller.updateMe
);
