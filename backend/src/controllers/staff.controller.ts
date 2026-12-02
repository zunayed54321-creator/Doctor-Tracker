import { Response } from 'express';
import * as staffService from '../services/staff.service';
import { AuthenticatedRequest } from '../types';
import { ApiError } from '../utils/apiError';
import { sendSuccess } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const getStaffMembers = asyncHandler(
  async (_req: AuthenticatedRequest, res: Response) => {
    const staff = await staffService.listStaffMembers();
    sendSuccess(res, {
      statusCode: 200,
      message: 'Staff access list retrieved successfully',
      data: staff,
    });
  }
);

export const createStaffMember = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const created = await staffService.grantStaffAccess(req.body);
    sendSuccess(res, {
      statusCode: 201,
      message: 'Staff access granted successfully',
      data: created,
    });
  }
);

export const updateStaffMember = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      throw ApiError.unauthorized('Authentication required');
    }
    const updated = await staffService.updateStaffAccess(
      req.params.id,
      req.user.id,
      req.body
    );
    sendSuccess(res, {
      statusCode: 200,
      message: 'Staff permissions updated successfully',
      data: updated,
    });
  }
);

export const deleteStaffMember = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      throw ApiError.unauthorized('Authentication required');
    }
    const result = await staffService.revokeStaffAccess(
      req.params.id,
      req.user.id
    );
    sendSuccess(res, {
      statusCode: 200,
      message: 'Staff access revoked successfully',
      data: result,
    });
  }
);
