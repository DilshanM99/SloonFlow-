import { Router } from 'express';
import { authRouter } from './modules/auth/auth.routes.js';
import { companyRouter } from './modules/companies/companies.routes.js';
import { usersRouter } from './modules/users/users.routes.js';
import { rolesRouter } from './modules/roles/roles.routes.js';
import { permissionsRouter } from './modules/permissions/permissions.routes.js';
import { servicesRouter } from './modules/services/services.routes.js';
import { requireAuth } from './middleware/auth.js';
import { db } from '@sloon/db';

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
router.use('/users', usersRouter);
router.use('/roles', rolesRouter);
router.use('/permissions', permissionsRouter);
router.use('/', servicesRouter);

// Lightweight branches lookup — returns branches for the current company
// A full branches CRUD module will be added in a future sprint
router.get('/branches', requireAuth, async (req, res, next) => {
  try {
    const branches = await db.branch.findMany({
      where: { companyId: req.user!.companyId, isActive: true },
      select: { id: true, name: true, city: true, isActive: true },
      orderBy: { name: 'asc' },
    });
    res.json({ success: true, data: branches });
  } catch (error) {
    next(error);
  }
});

