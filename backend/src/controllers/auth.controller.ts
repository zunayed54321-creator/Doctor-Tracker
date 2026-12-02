import { Response } from 'express';
import * as authService from '../services/auth.service';
import { AuthenticatedRequest } from '../types';
import { ApiError } from '../utils/apiError';
import { sendSuccess } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const setup = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const result = await authService.setupInitialAdmin(req.body);
  sendSuccess(res, {
    statusCode: 201,
    message: 'Initial admin account created successfully',
    data: result,
  });
});

export const login = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const result = await authService.loginAdmin(req.body);
  sendSuccess(res, {
    statusCode: 200,
    message: 'Login successful',
    data: result,
  });
});

export const logout = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.token) {
    throw ApiError.unauthorized('Authorization token is required');
  }
  await authService.logoutAdmin(req.token);
  sendSuccess(res, {
    statusCode: 200,
    message: 'Logged out successfully',
    data: { loggedOut: true },
  });
});

export const me = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw ApiError.unauthorized('Authentication required');
  }
  const user = await authService.getAdminProfile(req.user.id);
  sendSuccess(res, {
    statusCode: 200,
    message: 'Authenticated admin retrieved successfully',
    data: user,
  });
});

export const updatePassword = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      throw ApiError.unauthorized('Authentication required');
    }
    const result = await authService.updateOwnPassword(req.user.id, req.body);
    sendSuccess(res, {
      statusCode: 200,
      message: 'Password updated successfully',
      data: result,
    });
  }
);
