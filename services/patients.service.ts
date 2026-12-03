import { apiPaginatedRequest, apiRequest } from '@/lib/api-client';
import type {
  CreatePatientDto,
  PaginatedResponse,
  Patient,
  PatientConditionStatus,
  PatientQueryParams,
  UpdatePatientDto,
} from '@/types';

export interface BackendPatientDoctor {
  id: string;
  name: string;
  specialization: string;
  hospital?: string;
  email?: string;
  phone?: string;
}

export interface BackendPatientDto {
  id: string;
  name: string;
  doctorId: string | null;
  doctor?: BackendPatientDoctor | null;
  condition: string;
  contact: string;
  status: PatientConditionStatus;
  age?: number;
  gender?: 'Male' | 'Female' | 'Other';
  email?: string;
  visitDate?: string;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export function mapBackendPatient(raw: BackendPatientDto): Patient {
  const assignedDoctorId = raw.doctorId ?? raw.doctor?.id ?? null;
  return {
    id: raw.id,
    name: raw.name,
    age: raw.age,
    gender: raw.gender,
    phone: raw.contact || '',
    contact: raw.contact || '',
    email: raw.email,
    condition: raw.condition,
    status: raw.status,
    assignedDoctorId,
    assignedDoctorName: raw.doctor?.name,
    assignedDoctorSpecialization: raw.doctor?.specialization,
    assignedDoctorHospital: raw.doctor?.hospital,
    visitDate:
      raw.visitDate ||
      (raw.createdAt ? String(raw.createdAt).slice(0, 10) : undefined),
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
    notes: raw.notes,
  };
}

function buildCreatePatientPayload(dto: CreatePatientDto) {
  const payload: Record<string, unknown> = {
    name: dto.name.trim(),
    doctorId: dto.assignedDoctorId,
    condition: dto.condition.trim(),
    contact: dto.phone.trim(),
    status: dto.status,
  };

  if (dto.age !== undefined && !Number.isNaN(dto.age)) {
    payload.age = dto.age;
  }
  if (dto.gender) {
    payload.gender = dto.gender;
  }
  if (dto.email?.trim()) {
    payload.email = dto.email.trim().toLowerCase();
  }
  if (dto.visitDate?.trim()) {
    payload.visitDate = dto.visitDate.trim();
  }
  if (dto.notes?.trim()) {
    payload.notes = dto.notes.trim();
  }

  return payload;
}

function buildUpdatePatientPayload(dto: UpdatePatientDto) {
  const payload: Record<string, unknown> = {};

  if (dto.name !== undefined) payload.name = dto.name.trim();
  if (dto.assignedDoctorId !== undefined) payload.doctorId = dto.assignedDoctorId;
  if (dto.condition !== undefined) payload.condition = dto.condition.trim();
  if (dto.phone !== undefined) payload.contact = dto.phone.trim();
  if (dto.status !== undefined) payload.status = dto.status;
  if (dto.age !== undefined && !Number.isNaN(dto.age)) payload.age = dto.age;
  if (dto.gender !== undefined) payload.gender = dto.gender;
  if (dto.email !== undefined && dto.email.trim()) {
    payload.email = dto.email.trim().toLowerCase();
  }
  if (dto.visitDate !== undefined && dto.visitDate.trim()) {
    payload.visitDate = dto.visitDate.trim();
  }
  if (dto.notes !== undefined) {
    payload.notes = dto.notes.trim();
  }

  return payload;
}

export const patientsService = {
  async list(
    params: PatientQueryParams = {}
  ): Promise<PaginatedResponse<Patient>> {
    const selectedVisitDate = params.visitDate?.trim() || undefined;

    if (selectedVisitDate) {
      const response = await apiPaginatedRequest<BackendPatientDto>(
        '/patients',
        {
          method: 'GET',
          params: {
            search: params.search,
            condition:
              params.condition === 'All' ? undefined : params.condition,
            status: params.status === 'All' ? undefined : params.status,
            doctorId: params.doctorId === 'All' ? undefined : params.doctorId,
            page: 1,
            limit: 100,
          },
        }
      );

      const allMapped = response.data.map(mapBackendPatient);
      const matching = allMapped.filter(
        (patient) => patient.visitDate === selectedVisitDate
      );

      const page = Math.max(1, params.page ?? 1);
      const limit = Math.max(1, params.limit ?? 7);
      const total = matching.length;
      const totalPages = Math.max(1, Math.ceil(total / limit));
      const startIndex = (page - 1) * limit;
      const paginatedData = matching.slice(startIndex, startIndex + limit);

      return {
        data: paginatedData,
        meta: {
          page,
          limit,
          total,
          totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
        },
      };
    }

    const response = await apiPaginatedRequest<BackendPatientDto>('/patients', {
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

    return {
      data: response.data.map(mapBackendPatient),
      meta: response.meta,
    };
  },

  async getById(id: string): Promise<Patient> {
    const raw = await apiRequest<BackendPatientDto>(`/patients/${id}`, {
      method: 'GET',
    });
    return mapBackendPatient(raw);
  },

  async create(dto: CreatePatientDto): Promise<Patient> {
    const raw = await apiRequest<BackendPatientDto>('/patients', {
      method: 'POST',
      body: buildCreatePatientPayload(dto),
    });
    return mapBackendPatient(raw);
  },

  async update(id: string, dto: UpdatePatientDto): Promise<Patient> {
    const raw = await apiRequest<BackendPatientDto>(`/patients/${id}`, {
      method: 'PUT',
      body: buildUpdatePatientPayload(dto),
    });
    return mapBackendPatient(raw);
  },

  async remove(id: string): Promise<{ id: string }> {
    return apiRequest<{ id: string }>(`/patients/${id}`, {
      method: 'DELETE',
    });
  },
};
