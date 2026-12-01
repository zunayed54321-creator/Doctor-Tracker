import { Response } from 'express';
import { ApiErrorDetail, PaginationMetadata } from '../types';

interface SuccessPayload<T> {
  success: true;
  message: string;
  data: T;
  pagination?: PaginationMetadata;
}

interface ErrorPayload {
  success: false;
  message: string;
  errors: ApiErrorDetail[];
}

export function sendSuccess<T>(
  res: Response,
  {
    statusCode = 200,
    message = 'Request successful',
    data,
    pagination,
  }: {
    statusCode?: number;
    message?: string;
    data: T;
    pagination?: PaginationMetadata;
  }
): Response<SuccessPayload<T>> {
  const payload: SuccessPayload<T> = {
    success: true,
    message,
    data,
    ...(pagination ? { pagination } : {}),
  };

  return res.status(statusCode).json(payload);
}

export function sendError(
  res: Response,
  {
    statusCode = 500,
    message = 'Internal server error',
    errors = [],
  }: {
    statusCode?: number;
    message?: string;
    errors?: ApiErrorDetail[];
  }
): Response<ErrorPayload> {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
}
