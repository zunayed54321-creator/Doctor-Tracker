import { apiRequest } from '@/lib/api-client';
import {
  mapBackendDoctor,
  type BackendDoctorDto,
} from '@/services/doctors.service';
import {
  mapBackendPatient,
  type BackendPatientDto,
} from '@/services/patients.service';
import type {
  ClinicalActivityItem,
  DashboardStats,
  MonthlyPatientStat,
  PatientsPerDoctorStat,
  RecentActivityData,
} from '@/types';

export interface DashboardQueryParams {
  dateFrom?: string;
  dateTo?: string;
  specialization?: string;
  months?: number;
  limit?: number;
}

interface BackendDashboardStatsDto {
  totalDoctors: number;
  activeDoctors: number;
  totalPatients: number;
  newPatients: number;
  criticalCases: number;
  dischargedCases?: number;
  averagePatientsPerDoctor?: number;
  recoveryRate: number;
}

interface BackendRecentActivityDto {
  recentDoctors: BackendDoctorDto[];
  recentPatients: BackendPatientDto[];
  timeline: ClinicalActivityItem[];
}

function buildQueryParams(params: DashboardQueryParams) {
  return {
    dateFrom: params.dateFrom,
    dateTo: params.dateTo,
    specialization:
      params.specialization === 'All' ? undefined : params.specialization,
    months: params.months,
    limit: params.limit,
  };
}

export const dashboardService = {
  async getStats(params: DashboardQueryParams = {}): Promise<DashboardStats> {
    const queryParams = buildQueryParams(params);

    const [stats, patientsPerDoctor, monthlyStats] = await Promise.all([
      apiRequest<BackendDashboardStatsDto>('/dashboard/stats', {
        method: 'GET',
        params: queryParams,
      }),
      apiRequest<PatientsPerDoctorStat[]>('/dashboard/patients-per-doctor', {
        method: 'GET',
        params: queryParams,
      }),
      apiRequest<MonthlyPatientStat[]>('/dashboard/monthly-statistics', {
        method: 'GET',
        params: queryParams,
      }),
    ]);

    return {
      totalDoctors: stats.totalDoctors,
      activeDoctors: stats.activeDoctors,
      totalPatients: stats.totalPatients,
      newPatients: stats.newPatients,
      criticalCases: stats.criticalCases,
      dischargedCases: stats.dischargedCases,
      averagePatientsPerDoctor: stats.averagePatientsPerDoctor,
      recoveryRate: stats.recoveryRate,
      patientsPerDoctor: Array.isArray(patientsPerDoctor)
        ? patientsPerDoctor
        : [],
      monthlyStats: Array.isArray(monthlyStats) ? monthlyStats : [],
      recentDoctors: [],
      recentPatients: [],
      recentTimeline: [],
    };
  },

  async getPatientsPerDoctor(
    params: DashboardQueryParams = {}
  ): Promise<PatientsPerDoctorStat[]> {
    return apiRequest<PatientsPerDoctorStat[]>(
      '/dashboard/patients-per-doctor',
      {
        method: 'GET',
        params: buildQueryParams(params),
      }
    );
  },

  async getMonthlyStatistics(
    params: DashboardQueryParams = {}
  ): Promise<MonthlyPatientStat[]> {
    return apiRequest<MonthlyPatientStat[]>('/dashboard/monthly-statistics', {
      method: 'GET',
      params: buildQueryParams(params),
    });
  },

  async getRecentActivity(
    params: DashboardQueryParams = {}
  ): Promise<RecentActivityData> {
    const raw = await apiRequest<BackendRecentActivityDto>(
      '/dashboard/recent-activity',
      {
        method: 'GET',
        params: buildQueryParams(params),
      }
    );

    return {
      recentDoctors: Array.isArray(raw?.recentDoctors)
        ? raw.recentDoctors.map(mapBackendDoctor)
        : [],
      recentPatients: Array.isArray(raw?.recentPatients)
        ? raw.recentPatients.map(mapBackendPatient)
        : [],
      timeline: Array.isArray(raw?.timeline) ? raw.timeline : [],
    };
  },
};
