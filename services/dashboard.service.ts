import { apiRequest, isUsingDemoFallback } from '@/lib/api-client';
import { demoStore } from '@/lib/demo-data';
import type {
  DashboardStats,
  MonthlyPatientStat,
  PatientsPerDoctorStat,
  ScheduleSlot,
} from '@/types';

const delay = (ms = 200) => new Promise((resolve) => setTimeout(resolve, ms));

export interface DashboardQueryParams {
  dateFrom?: string;
  dateTo?: string;
  specialization?: string;
}

export const dashboardService = {
  async getStats(params: DashboardQueryParams = {}): Promise<DashboardStats> {
    if (isUsingDemoFallback()) {
      await delay();
      return demoStore.getDashboardStats(params);
    }

    const queryParams = {
      dateFrom: params.dateFrom,
      dateTo: params.dateTo,
      specialization:
        params.specialization === 'All' ? undefined : params.specialization,
    };

    const [stats, patientsPerDoctor, monthlyStats] = await Promise.all([
      apiRequest<DashboardStats>('/dashboard/stats', {
        method: 'GET',
        params: queryParams,
      }),
      apiRequest<PatientsPerDoctorStat[]>('/dashboard/patients-per-doctor', {
        method: 'GET',
        params: queryParams,
      }).catch(() => null),
      apiRequest<MonthlyPatientStat[]>('/dashboard/monthly-statistics', {
        method: 'GET',
        params: queryParams,
      }).catch(() => null),
    ]);

    return {
      ...stats,
      patientsPerDoctor: patientsPerDoctor ?? stats.patientsPerDoctor ?? [],
      monthlyStats: monthlyStats ?? stats.monthlyStats ?? [],
      scheduleByDay: stats.scheduleByDay ?? {},
    };
  },

  async getPatientsPerDoctor(
    params: DashboardQueryParams = {}
  ): Promise<PatientsPerDoctorStat[]> {
    if (isUsingDemoFallback()) {
      await delay(140);
      return demoStore.getPatientsPerDoctor(params.specialization);
    }

    return apiRequest<PatientsPerDoctorStat[]>(
      '/dashboard/patients-per-doctor',
      {
        method: 'GET',
        params: {
          dateFrom: params.dateFrom,
          dateTo: params.dateTo,
          specialization:
            params.specialization === 'All' ? undefined : params.specialization,
        },
      }
    );
  },

  async getMonthlyStatistics(
    params: DashboardQueryParams = {}
  ): Promise<MonthlyPatientStat[]> {
    if (isUsingDemoFallback()) {
      await delay(140);
      return demoStore.getMonthlyStatistics();
    }

    return apiRequest<MonthlyPatientStat[]>('/dashboard/monthly-statistics', {
      method: 'GET',
      params: {
        dateFrom: params.dateFrom,
        dateTo: params.dateTo,
        specialization:
          params.specialization === 'All' ? undefined : params.specialization,
      },
    });
  },

  async toggleScheduleSlot(
    dayKey: string,
    slotId: string
  ): Promise<ScheduleSlot[]> {
    if (isUsingDemoFallback()) {
      await delay(100);
      return demoStore.toggleScheduleSlot(dayKey, slotId);
    }

    return demoStore.toggleScheduleSlot(dayKey, slotId);
  },
};
