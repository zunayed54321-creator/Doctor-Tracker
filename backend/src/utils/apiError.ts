import { ApiErrorDetail } from '../types';

export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly errors: ApiErrorDetail[];
  public readonly isOperational: boolean;

  constructor(
    statusCode: number,
    message: string,
    errors: ApiErrorDetail[] = [],
    isOperational = true
  ) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = isOperational;
    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message: string, errors: ApiErrorDetail[] = []) {
    return new ApiError(400, message, errors);
  }

  static unauthorized(message = 'Authentication required', errors: ApiErrorDetail[] = []) {
    return new ApiError(401, message, errors);
  }

  static forbidden(message = 'Access denied', errors: ApiErrorDetail[] = []) {
    return new ApiError(403, message, errors);
  }

  static notFound(message = 'Resource not found', errors: ApiErrorDetail[] = []) {
    return new ApiError(404, message, errors);
  }

  static conflict(message: string, errors: ApiErrorDetail[] = []) {
    return new ApiError(409, message, errors);
  }

  static internal(message = 'Internal server error') {
    return new ApiError(500, message, [], false);
  }
}
