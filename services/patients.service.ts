import { apiRequest, isUsingDemoFallback } from '@/lib/api-client';
import { demoStore } from '@/lib/demo-data';
import type {
  CreatePatientDto,
  PaginatedResponse,
  Patient,
  PatientQueryParams,
  UpdatePatientDto,
} from '@/types';

const delay = (ms = 220) => new Promise((resolve) => setTimeout(resolve, ms));

export const patientsService = {
  async list(params: PatientQueryParams = {}): Promise<PaginatedResponse<Patient>> {
    if (isUsingDemoFallback()) {
      await delay();
      return demoStore.getPatients(params);
    }

    return apiRequest<PaginatedResponse<Patient>>('/patients', {
      method: 'GET',
      params: {
        search: params.search,
        condition: params.condition === 'All' ? undefined : params.condition,
        status: params.status === 'All' ? undefined : params.status,
        doctorId: params.doctorId === 'All' ? undefined : params.doctorId,
        dateFrom: params.dateFrom,
        dateTo: params.dateTo,
        page: params.page,
        limit: params.limit,
      },
    });
  },

  async getById(id: string): Promise<Patient> {
    if (isUsingDemoFallback()) {
      await delay(160);
      const patient = demoStore.getPatientById(id);
      if (!patient) throw new Error('Patient record not found.');
      return patient;
    }

    return apiRequest<Patient>(`/patients/${id}`, {
      method: 'GET',
    });
  },

  async create(dto: CreatePatientDto): Promise<Patient> {
    if (isUsingDemoFallback()) {
      await delay(240);
      return demoStore.createPatient(dto);
    }

    return apiRequest<Patient>('/patients', {
      method: 'POST',
      body: dto,
    });
  },

  async update(id: string, dto: UpdatePatientDto): Promise<Patient> {
    if (isUsingDemoFallback()) {
      await delay(220);
      const updated = demoStore.updatePatient(id, dto);
      if (!updated) throw new Error('Patient record not found.');
      return updated;
    }

    return apiRequest<Patient>(`/patients/${id}`, {
      method: 'PUT',
      body: dto,
    });
  },

  async remove(id: string): Promise<{ success: boolean }> {
    if (isUsingDemoFallback()) {
      await delay(200);
      const ok = demoStore.deletePatient(id);
      if (!ok) throw new Error('Patient record not found.');
      return { success: true };
    }

    return apiRequest<{ success: boolean }>(`/patients/${id}`, {
      method: 'DELETE',
    });
  },
};
