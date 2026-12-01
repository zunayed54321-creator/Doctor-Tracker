import { Router } from 'express';
import * as dashboardController from '../controllers/dashboard.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { dashboardQuerySchema } from '../validators/dashboard.validator';

const router = Router();

router.use(authenticate);

router.get('/stats', validate(dashboardQuerySchema), dashboardController.getStats);
router.get(
  '/patients-per-doctor',
  validate(dashboardQuerySchema),
  dashboardController.getPatientsPerDoctor
);
router.get(
  '/monthly-statistics',
  validate(dashboardQuerySchema),
  dashboardController.getMonthlyStatistics
);
router.get(
  '/recent-activity',
  validate(dashboardQuerySchema),
  dashboardController.getRecentActivity
);

export default router;
