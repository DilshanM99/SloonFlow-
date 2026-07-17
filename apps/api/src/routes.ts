import { Router } from 'express';
import { authRouter } from './modules/auth/auth.routes.js';
import { companyRouter } from './modules/companies/companies.routes.js';

export const router: Router = Router();

// Health Check
router.get('/health', (_req, res) => {
  res.json({
    success: true,
    data: {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    },
  });
});

router.use('/auth', authRouter);
router.use('/companies', companyRouter);

