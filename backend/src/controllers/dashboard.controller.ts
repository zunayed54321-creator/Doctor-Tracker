import { Request, Response } from 'express';
import * as dashboardService from '../services/dashboard.service';
import { sendSuccess } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const getStats = asyncHandler(async (req: Request, res: Response) => {
  const stats = await dashboardService.getDashboardStats(
    req.query as dashboardService.DashboardQuery
  );

  sendSuccess(res, {
    statusCode: 200,
    message: 'Dashboard statistics retrieved successfully',
    data: stats,
  });
});

export const getPatientsPerDoctor = asyncHandler(
  async (req: Request, res: Response) => {
    const distribution = await dashboardService.getPatientsPerDoctor(
      req.query as dashboardService.DashboardQuery
    );

    sendSuccess(res, {
      statusCode: 200,
      message: 'Patients per doctor distribution retrieved successfully',
      data: distribution,
    });
  }
);

export const getMonthlyStatistics = asyncHandler(
  async (req: Request, res: Response) => {
    const monthly = await dashboardService.getMonthlyStatistics(
      req.query as dashboardService.DashboardQuery
    );

    sendSuccess(res, {
      statusCode: 200,
      message: 'Monthly patient statistics retrieved successfully',
      data: monthly,
    });
  }
);

export const getRecentActivity = asyncHandler(
  async (req: Request, res: Response) => {
    const activity = await dashboardService.getRecentActivity(
      req.query as dashboardService.DashboardQuery
    );

    sendSuccess(res, {
      statusCode: 200,
      message: 'Recent activity retrieved successfully',
      data: activity,
    });
  }
);
