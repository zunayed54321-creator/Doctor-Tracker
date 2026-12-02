import { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { sanitizeMongoErrorMessage } from '../config/db';
import { env } from '../config/env';
import { ApiErrorDetail } from '../types';
import { ApiError } from '../utils/apiError';
import { sendError } from '../utils/apiResponse';

interface MongoDuplicateKeyError extends Error {
  code?: number;
  keyValue?: Record<string, unknown>;
}

export function sanitizeErrorMessage(message: string): string {
  return sanitizeMongoErrorMessage(message)
    .replace(
      /\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g,
      '<redacted-jwt>'
    )
    .replace(/\b(Bearer)\s+[A-Za-z0-9._~+/=-]+/gi, '$1 <redacted>')
    .replace(
      /\b(password|passwd|pwd|jwt_secret|secret|token|mongodb_uri|api_key|apikey)\s*([:=])\s*([^\s,;]+)/gi,
      '$1$2<redacted>'
    );
}

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} not found`));
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ApiError) {
    sendError(res, {
      statusCode: err.statusCode,
      message: err.message,
      errors: err.errors,
    });
    return;
  }

  if (err instanceof ZodError) {
    const errors: ApiErrorDetail[] = err.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    sendError(res, {
      statusCode: 400,
      message: 'Validation failed',
      errors,
    });
    return;
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const errors: ApiErrorDetail[] = Object.values(err.errors).map((valErr) => ({
      field: valErr.path,
      message: valErr.message,
    }));
    sendError(res, {
      statusCode: 400,
      message: 'Database validation failed',
      errors,
    });
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    sendError(res, {
      statusCode: 400,
      message: `Invalid value for field '${err.path}'`,
      errors: [{ field: err.path, message: `Invalid ${err.path} format` }],
    });
    return;
  }

  const mongoErr = err as MongoDuplicateKeyError;
  if (mongoErr.code === 11000 && mongoErr.keyValue) {
    const duplicateFields = Object.keys(mongoErr.keyValue);
    const errors: ApiErrorDetail[] = duplicateFields.map((field) => ({
      field,
      message: `${field} already exists`,
    }));
    sendError(res, {
      statusCode: 409,
      message: `Duplicate value for ${duplicateFields.join(', ')}`,
      errors,
    });
    return;
  }

  if (err instanceof SyntaxError && 'body' in err) {
    sendError(res, {
      statusCode: 400,
      message: 'Malformed JSON request payload',
      errors: [],
    });
    return;
  }

  const safeMessage = sanitizeErrorMessage(err.message || 'Internal server error');

  if (env.nodeEnv !== 'test') {
    console.error('Unhandled error:', safeMessage);
  }

  sendError(res, {
    statusCode: 500,
    message:
      env.nodeEnv === 'production' ? 'Internal server error' : safeMessage,
    errors: [],
  });
}
