import { NextFunction, Request, Response, Router } from 'express';
import { isInitialSetupEnabled } from '../config/env';
import * as authController from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authRateLimiter } from '../middleware/rateLimit.middleware';
import { validate } from '../middleware/validate.middleware';
import { Admin } from '../models/admin.model';
import { ApiError } from '../utils/apiError';
import { asyncHandler } from '../utils/asyncHandler';
import {
  loginSchema,
  setupAdminSchema,
  updatePasswordSchema,
} from '../validators/auth.validator';

const router = Router();

const requireInitialSetupAllowed = asyncHandler(
  async (_req: Request, _res: Response, next: NextFunction) => {
    if (!isInitialSetupEnabled()) {
      throw ApiError.forbidden('Initial admin setup is disabled.');
    }

    const adminExists = await Admin.exists({});
    if (adminExists) {
      throw ApiError.conflict(
        'Initial admin setup has already been completed. Please sign in.'
      );
    }

    next();
  }
);

router.post(
  '/setup',
  authRateLimiter,
  requireInitialSetupAllowed,
  validate(setupAdminSchema),
  authController.setup
);
router.post('/login', authRateLimiter, validate(loginSchema), authController.login);
router.post('/logout', authenticate, authController.logout);
router.get('/me', authenticate, authController.me);
router.put(
  '/password',
  authenticate,
  validate(updatePasswordSchema),
  authController.updatePassword
);

export default router;
