import type { Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service.js';
import { db } from '@sloon/db';
import { AppError } from '../../lib/app-error.js';


const authService = new AuthService();

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

export class AuthController {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.register(req.body);

      // Set HttpOnly refresh token cookie
      res.cookie('refreshToken', result.refreshToken, COOKIE_OPTIONS);

      res.status(201).json({
        success: true,
        data: {
          user: result.user,
          company: result.company,
          accessToken: result.accessToken,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.login(req.body);

      // Set HttpOnly refresh token cookie
      res.cookie('refreshToken', result.refreshToken, COOKIE_OPTIONS);

      res.status(200).json({
        success: true,
        data: {
          user: result.user,
          company: result.company,
          permissions: result.permissions,
          accessToken: result.accessToken,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      // Read refresh token from either cookies or body
      const refreshToken = req.cookies.refreshToken || req.body.refreshToken;

      const result = await authService.refresh(refreshToken);

      // Update HttpOnly cookie with new refreshed token
      res.cookie('refreshToken', result.refreshToken, COOKIE_OPTIONS);

      res.status(200).json({
        success: true,
        data: {
          accessToken: result.accessToken,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async logout(req: Request, res: Response, next: NextFunction) {
    try {
      const refreshToken = req.cookies.refreshToken || req.body.refreshToken;

      if (refreshToken) {
        await authService.logout(refreshToken);
      }

      res.clearCookie('refreshToken', {
        ...COOKIE_OPTIONS,
        maxAge: 0,
      });

      res.status(200).json({
        success: true,
        data: { message: 'Logged out successfully' },
      });
    } catch (error) {
      next(error);
    }
  }

  async getMe(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw AppError.unauthorized('Not authenticated');
      }

      const company = await db.company.findFirst({
        where: { id: req.user.companyId },
      });

      res.status(200).json({
        success: true,
        data: {
          user: req.user,
          company: company ? {
            id: company.id,
            name: company.name,
            slug: company.slug,
            logo: company.logo,
            primaryColor: company.primaryColor,
            timezone: company.timezone,
          } : null,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

