'use client';

import { useQuery } from '@tanstack/react-query';
import {
  dashboardService,
  type DashboardQueryParams,
} from '@/services/dashboard.service';

export const dashboardKeys = {
  all: ['dashboard'] as const,
  stats: (params: DashboardQueryParams) =>
    [...dashboardKeys.all, 'stats', params] as const,
  patientsPerDoctor: (params: DashboardQueryParams) =>
    [...dashboardKeys.all, 'patients-per-doctor', params] as const,
  monthlyStatistics: (params: DashboardQueryParams) =>
    [...dashboardKeys.all, 'monthly-statistics', params] as const,
  recentActivity: (params: DashboardQueryParams) =>
    [...dashboardKeys.all, 'recent-activity', params] as const,
};

export function useDashboardStats(params: DashboardQueryParams = {}) {
  return useQuery({
    queryKey: dashboardKeys.stats(params),
    queryFn: () => dashboardService.getStats(params),
  });
}

export function usePatientsPerDoctor(params: DashboardQueryParams = {}) {
  return useQuery({
    queryKey: dashboardKeys.patientsPerDoctor(params),
    queryFn: () => dashboardService.getPatientsPerDoctor(params),
  });
}

export function useMonthlyStatistics(params: DashboardQueryParams = {}) {
  return useQuery({
    queryKey: dashboardKeys.monthlyStatistics(params),
    queryFn: () => dashboardService.getMonthlyStatistics(params),
  });
}

export function useRecentActivity(params: DashboardQueryParams = {}) {
  return useQuery({
    queryKey: dashboardKeys.recentActivity(params),
    queryFn: () => dashboardService.getRecentActivity(params),
  });
}
