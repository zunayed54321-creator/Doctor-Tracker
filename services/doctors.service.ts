import { apiRequest, isUsingDemoFallback } from '@/lib/api-client';
import { demoStore } from '@/lib/demo-data';
import { DEMO_MEDIA } from '@/lib/demo-media';
import type {
  CreateDoctorDto,
  CreatePatientDto,
  Doctor,
  DoctorQueryParams,
  PaginatedResponse,
  Patient,
  UpdateDoctorDto,
} from '@/types';

const delay = (ms = 220) => new Promise((resolve) => setTimeout(resolve, ms));

export const doctorsService = {
  async list(params: DoctorQueryParams = {}): Promise<PaginatedResponse<Doctor>> {
    if (isUsingDemoFallback()) {
      await delay();
      return demoStore.getDoctors(params);
    }

    return apiRequest<PaginatedResponse<Doctor>>('/doctors', {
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
  },

  async getById(id: string): Promise<Doctor> {
    if (isUsingDemoFallback()) {
      await delay(180);
      const doc = demoStore.getDoctorById(id);
      if (!doc) {
        throw new Error('Doctor record not found.');
      }
      return doc;
    }

    return apiRequest<Doctor>(`/doctors/${id}`, { method: 'GET' });
  },

  async create(dto: CreateDoctorDto): Promise<Doctor> {
    if (isUsingDemoFallback()) {
      await delay(260);
      const avatarIdx = Math.floor(
        Math.random() * DEMO_MEDIA.doctorAvatars.length
      );
      const coverIdx = Math.floor(
        Math.random() * DEMO_MEDIA.hospitalCovers.length
      );
      return demoStore.createDoctor({
        name: dto.name,
        specialization: dto.specialization,
        hospital: dto.hospital,
        hospitalAddress:
          dto.hospitalAddress || `${dto.hospital}, Clinical Campus`,
        phone: dto.phone,
        email: dto.email,
        avatarUrl: DEMO_MEDIA.doctorAvatars[avatarIdx],
        coverUrl: DEMO_MEDIA.hospitalCovers[coverIdx],
        consultationHours:
          dto.consultationHours || 'Mon – Fri · 09:00 AM – 05:00 PM',
        licenseNumber: `CA-MD-${Math.floor(100000 + Math.random() * 899999)}`,
        verified: true,
        status: dto.status || 'Available Now',
        bio:
          dto.bio ||
          `Attending specialist in ${dto.specialization} practicing at ${dto.hospital}.`,
        tags: [dto.specialization, 'Attending', 'Outpatient Care'],
      });
    }

    return apiRequest<Doctor>('/doctors', {
      method: 'POST',
      body: dto,
    });
  },

  async update(id: string, dto: UpdateDoctorDto): Promise<Doctor> {
    if (isUsingDemoFallback()) {
      await delay(240);
      const updated = demoStore.updateDoctor(id, dto);
      if (!updated) throw new Error('Doctor not found');
      return updated;
    }

    return apiRequest<Doctor>(`/doctors/${id}`, {
      method: 'PUT',
      body: dto,
    });
  },

  async remove(id: string): Promise<{ success: boolean }> {
    if (isUsingDemoFallback()) {
      await delay(220);
      const ok = demoStore.deleteDoctor(id);
      if (!ok) throw new Error('Doctor not found');
      return { success: true };
    }

    return apiRequest<{ success: boolean }>(`/doctors/${id}`, {
      method: 'DELETE',
    });
  },

  async getPatients(doctorId: string): Promise<Patient[]> {
    if (isUsingDemoFallback()) {
      await delay(160);
      return demoStore.getPatients({ doctorId, page: 1, limit: 100 }).data;
    }

    const res = await apiRequest<PaginatedResponse<Patient> | Patient[]>(
      '/patients',
      {
        method: 'GET',
        params: { doctorId, page: 1, limit: 100 },
      }
    );
    return Array.isArray(res) ? res : res.data;
  },

  async assignExistingPatient(
    doctorId: string,
    patientId: string
  ): Promise<Patient> {
    if (isUsingDemoFallback()) {
      await delay(200);
      const updated = demoStore.updatePatient(patientId, {
        assignedDoctorId: doctorId,
      });
      if (!updated) throw new Error('Patient not found');
      return updated;
    }

    return apiRequest<Patient>(`/patients/${patientId}`, {
      method: 'PUT',
      body: { assignedDoctorId: doctorId },
    });
  },

  async createAndAssignPatient(
    doctorId: string,
    dto: Omit<CreatePatientDto, 'assignedDoctorId'>
  ): Promise<Patient> {
    if (isUsingDemoFallback()) {
      await delay(220);
      return demoStore.createPatient({
        ...dto,
        assignedDoctorId: doctorId,
      });
    }

    return apiRequest<Patient>('/patients', {
      method: 'POST',
      body: { ...dto, assignedDoctorId: doctorId },
    });
  },

  async removePatientFromDoctor(
    _doctorId: string,
    patientId: string
  ): Promise<Patient | { success: boolean }> {
    if (isUsingDemoFallback()) {
      await delay(200);
      const updated = demoStore.updatePatient(patientId, {
        assignedDoctorId: null,
      });
      if (!updated) throw new Error('Patient not found');
      return { success: true };
    }

    return apiRequest<Patient>(`/patients/${patientId}`, {
      method: 'PUT',
      body: { assignedDoctorId: null },
    });
  },
};
