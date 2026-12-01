import { Router } from 'express';
import * as patientController from '../controllers/patient.controller';
import { authenticate } from '../middleware/auth.middleware';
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
router.post('/', validate(createPatientSchema), patientController.createPatient);
router.put('/:id', validate(updatePatientSchema), patientController.updatePatient);
router.delete('/:id', validate(patientIdParamSchema), patientController.deletePatient);

export default router;
