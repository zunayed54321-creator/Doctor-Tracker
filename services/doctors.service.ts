import { apiPaginatedRequest, apiRequest } from '@/lib/api-client';
import {
  mapBackendPatient,
  type BackendPatientDto,
} from '@/services/patients.service';
import type {
  CreateDoctorDto,
  CreatePatientDto,
  Doctor,
  DoctorQueryParams,
  DoctorStatus,
  PaginatedResponse,
  Patient,
  UpdateDoctorDto,
} from '@/types';

export interface BackendDoctorDto {
  id: string;
  name: string;
  specialization: string;
  hospital: string;
  hospitalAddress?: string;
  phone: string;
  email: string;
  avatarUrl?: string;
  coverUrl?: string;
  consultationHours?: string;
  licenseNumber?: string;
  verified?: boolean;
  status?: DoctorStatus;
  bio?: string;
  tags?: string[];
  patientCount?: number;
  createdAt: string;
  updatedAt: string;
}

export function mapBackendDoctor(raw: BackendDoctorDto): Doctor {
  return {
    id: raw.id,
    name: raw.name,
    specialization: raw.specialization,
    hospital: raw.hospital,
    hospitalAddress: raw.hospitalAddress,
    phone: raw.phone,
    email: raw.email,
    avatarUrl: raw.avatarUrl,
    coverUrl: raw.coverUrl,
    consultationHours: raw.consultationHours,
    licenseNumber: raw.licenseNumber,
    verified: Boolean(raw.verified ?? true),
    status: raw.status ?? 'Available Now',
    bio: raw.bio,
    tags: Array.isArray(raw.tags) ? raw.tags : [],
    patientCount: Number(raw.patientCount ?? 0),
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

function buildDoctorPayload(dto: CreateDoctorDto | UpdateDoctorDto) {
  const payload: Record<string, unknown> = {};

  if (dto.name !== undefined) payload.name = dto.name.trim();
  if (dto.specialization !== undefined)
    payload.specialization = dto.specialization.trim();
  if (dto.hospital !== undefined) payload.hospital = dto.hospital.trim();
  if (dto.phone !== undefined) payload.phone = dto.phone.trim();
  if (dto.email !== undefined) payload.email = dto.email.trim().toLowerCase();
  if (dto.hospitalAddress !== undefined && dto.hospitalAddress.trim()) {
    payload.hospitalAddress = dto.hospitalAddress.trim();
  }
  if (dto.consultationHours !== undefined && dto.consultationHours.trim()) {
    payload.consultationHours = dto.consultationHours.trim();
  }
  if (dto.licenseNumber !== undefined && dto.licenseNumber.trim()) {
    payload.licenseNumber = dto.licenseNumber.trim();
  }
  if (dto.status !== undefined) payload.status = dto.status;
  if (dto.bio !== undefined && dto.bio.trim()) {
    payload.bio = dto.bio.trim();
  }
  if (dto.tags !== undefined) payload.tags = dto.tags;

  return payload;
}

export const doctorsService = {
  async list(
    params: DoctorQueryParams = {}
  ): Promise<PaginatedResponse<Doctor>> {
    const response = await apiPaginatedRequest<BackendDoctorDto>('/doctors', {
      method: 'GET',
      params: {
        search: params.search,
        specialization:
          params.specialization === 'All' ? undefined : params.specialization,
        dateFrom: params.dateFrom,
        dateTo: params.dateTo,
        page: params.page,
        limit: params.limit,
      },
    });

    return {
      data: response.data.map(mapBackendDoctor),
      meta: response.meta,
    };
  },

  async getById(id: string): Promise<Doctor> {
    const raw = await apiRequest<BackendDoctorDto>(`/doctors/${id}`, {
      method: 'GET',
    });
    return mapBackendDoctor(raw);
  },

  async create(dto: CreateDoctorDto): Promise<Doctor> {
    const raw = await apiRequest<BackendDoctorDto>('/doctors', {
      method: 'POST',
      body: buildDoctorPayload(dto),
    });
    return mapBackendDoctor(raw);
  },

  async update(id: string, dto: UpdateDoctorDto): Promise<Doctor> {
    const raw = await apiRequest<BackendDoctorDto>(`/doctors/${id}`, {
      method: 'PUT',
      body: buildDoctorPayload(dto),
    });
    return mapBackendDoctor(raw);
  },

  async remove(id: string): Promise<{ id: string }> {
    return apiRequest<{ id: string }>(`/doctors/${id}`, {
      method: 'DELETE',
    });
  },

  async getPatients(doctorId: string): Promise<Patient[]> {
    const res = await apiPaginatedRequest<BackendPatientDto>('/patients', {
      method: 'GET',
      params: { doctorId, page: 1, limit: 100 },
    });
    return res.data.map(mapBackendPatient);
  },

  async assignExistingPatient(
    doctorId: string,
    patientId: string
  ): Promise<Patient> {
    const raw = await apiRequest<BackendPatientDto>(`/patients/${patientId}`, {
      method: 'PUT',
      body: { doctorId },
    });
    return mapBackendPatient(raw);
  },

  async createAndAssignPatient(
    doctorId: string,
    dto: Omit<CreatePatientDto, 'assignedDoctorId'>
  ): Promise<Patient> {
    const payload: Record<string, unknown> = {
      name: dto.name.trim(),
      doctorId,
      condition: dto.condition.trim(),
      contact: dto.phone.trim(),
      status: dto.status,
    };
    if (dto.age !== undefined && !Number.isNaN(dto.age)) payload.age = dto.age;
    if (dto.gender) payload.gender = dto.gender;
    if (dto.email?.trim()) payload.email = dto.email.trim().toLowerCase();
    if (dto.visitDate?.trim()) payload.visitDate = dto.visitDate.trim();
    if (dto.notes?.trim()) payload.notes = dto.notes.trim();

    const raw = await apiRequest<BackendPatientDto>('/patients', {
      method: 'POST',
      body: payload,
    });
    return mapBackendPatient(raw);
  },

  async removePatientFromDoctor(
    _doctorId: string,
    patientId: string
  ): Promise<Patient> {
    const raw = await apiRequest<BackendPatientDto>(`/patients/${patientId}`, {
      method: 'PUT',
      body: { doctorId: null },
    });
    return mapBackendPatient(raw);
  },
};
