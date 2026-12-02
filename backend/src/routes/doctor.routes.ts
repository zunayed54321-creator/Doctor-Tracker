import { Router } from 'express';
import * as doctorController from '../controllers/doctor.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  createDoctorSchema,
  doctorIdParamSchema,
  doctorQuerySchema,
  updateDoctorSchema,
} from '../validators/doctor.validator';

const router = Router();

router.use(authenticate);

router.get('/', validate(doctorQuerySchema), doctorController.getDoctors);
router.get('/:id', validate(doctorIdParamSchema), doctorController.getDoctorById);
router.post(
  '/',
  requireRole('admin', 'Hospital Manager', 'Medical Coordinator'),
  validate(createDoctorSchema),
  doctorController.createDoctor
);
router.put(
  '/:id',
  requireRole('admin', 'Hospital Manager', 'Medical Coordinator'),
  validate(updateDoctorSchema),
  doctorController.updateDoctor
);
router.delete(
  '/:id',
  requireRole('admin', 'Hospital Manager', 'Medical Coordinator'),
  validate(doctorIdParamSchema),
  doctorController.deleteDoctor
);

export default router;
