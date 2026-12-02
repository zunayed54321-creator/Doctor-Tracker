import { Router } from 'express';
import * as patientController from '../controllers/patient.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  createPatientSchema,
  patientIdParamSchema,
  patientQuerySchema,
  updatePatientSchema,
} from '../validators/patient.validator';

const router = Router();

router.use(authenticate);

router.get('/', validate(patientQuerySchema), patientController.getPatients);
router.get('/:id', validate(patientIdParamSchema), patientController.getPatientById);
router.post(
  '/',
  requireRole('admin', 'Hospital Manager', 'Registration Officer'),
  validate(createPatientSchema),
  patientController.createPatient
);
router.put(
  '/:id',
  requireRole('admin', 'Hospital Manager', 'Registration Officer'),
  validate(updatePatientSchema),
  patientController.updatePatient
);
router.delete(
  '/:id',
  requireRole('admin', 'Hospital Manager', 'Registration Officer'),
  validate(patientIdParamSchema),
  patientController.deletePatient
);

export default router;
