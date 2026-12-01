import { Request, Response } from 'express';
import * as doctorService from '../services/doctor.service';
import { sendSuccess } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const getDoctors = asyncHandler(async (req: Request, res: Response) => {
  const { doctors, pagination } = await doctorService.listDoctors(
    req.query as doctorService.ListDoctorsQuery
  );

  sendSuccess(res, {
    statusCode: 200,
    message: 'Doctors retrieved successfully',
    data: doctors,
    pagination,
  });
});

export const getDoctorById = asyncHandler(async (req: Request, res: Response) => {
  const doctor = await doctorService.getDoctorById(req.params.id);

  sendSuccess(res, {
    statusCode: 200,
    message: 'Doctor retrieved successfully',
    data: doctor,
  });
});

export const createDoctor = asyncHandler(async (req: Request, res: Response) => {
  const doctor = await doctorService.createDoctor(req.body);

  sendSuccess(res, {
    statusCode: 201,
    message: 'Doctor created successfully',
    data: doctor,
  });
});

export const updateDoctor = asyncHandler(async (req: Request, res: Response) => {
  const doctor = await doctorService.updateDoctor(req.params.id, req.body);

  sendSuccess(res, {
    statusCode: 200,
    message: 'Doctor updated successfully',
    data: doctor,
  });
});

export const deleteDoctor = asyncHandler(async (req: Request, res: Response) => {
  const result = await doctorService.deleteDoctor(req.params.id);

  sendSuccess(res, {
    statusCode: 200,
    message: 'Doctor deleted successfully',
    data: result,
  });
});
