import { Router } from 'express';
import { AuthController } from './auth.controller.js';
import { requireAuth } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { registerSchema, loginSchema, refreshTokenSchema } from '@sloon/types';

export const authRouter: Router = Router();
const controller = new AuthController();

authRouter.post('/register', validate(registerSchema), controller.register);
authRouter.post('/login', validate(loginSchema), controller.login);

authRouter.post('/refresh', (req, res, next) => {
  if (req.cookies.refreshToken) {
    next();
  } else {
    validate(refreshTokenSchema)(req, res, next);
  }
}, controller.refresh);

authRouter.post('/logout', controller.logout);
authRouter.get('/me', requireAuth, controller.getMe);

