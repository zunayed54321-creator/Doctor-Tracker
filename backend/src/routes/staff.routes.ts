import { Router } from 'express';
import * as staffController from '../controllers/staff.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  createStaffSchema,
  staffIdParamSchema,
  updateStaffSchema,
} from '../validators/staff.validator';

const router = Router();

router.use(authenticate);
router.use(requireRole('admin', 'Hospital Manager'));

router.get('/', staffController.getStaffMembers);
router.post('/', validate(createStaffSchema), staffController.createStaffMember);
router.patch(
  '/:id',
  validate(updateStaffSchema),
  staffController.updateStaffMember
);
router.delete(
  '/:id',
  validate(staffIdParamSchema),
  staffController.deleteStaffMember
);

export default router;
