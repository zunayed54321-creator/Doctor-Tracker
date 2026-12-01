import { Request, Response } from 'express';
import * as patientService from '../services/patient.service';
import { sendSuccess } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const getPatients = asyncHandler(async (req: Request, res: Response) => {
  const { patients, pagination } = await patientService.listPatients(
    req.query as patientService.ListPatientsQuery
  );

  sendSuccess(res, {
    statusCode: 200,
    message: 'Patients retrieved successfully',
    data: patients,
    pagination,
  });
});

export const getPatientById = asyncHandler(async (req: Request, res: Response) => {
  const patient = await patientService.getPatientById(req.params.id);

  sendSuccess(res, {
    statusCode: 200,
    message: 'Patient retrieved successfully',
    data: patient,
  });
});

export const createPatient = asyncHandler(async (req: Request, res: Response) => {
  const patient = await patientService.createPatient(req.body);

  sendSuccess(res, {
    statusCode: 201,
    message: 'Patient created successfully',
    data: patient,
  });
});

export const updatePatient = asyncHandler(async (req: Request, res: Response) => {
  const patient = await patientService.updatePatient(req.params.id, req.body);

  sendSuccess(res, {
    statusCode: 200,
    message: 'Patient updated successfully',
    data: patient,
  });
});

export const deletePatient = asyncHandler(async (req: Request, res: Response) => {
  const result = await patientService.deletePatient(req.params.id);

  sendSuccess(res, {
    statusCode: 200,
    message: 'Patient deleted successfully',
    data: result,
  });
});
