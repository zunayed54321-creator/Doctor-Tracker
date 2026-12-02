import { apiRequest } from '@/lib/api-client';
import type {
  CreateStaffDto,
  StaffMember,
  UpdateStaffDto,
} from '@/types';

export const staffService = {
  async list(): Promise<StaffMember[]> {
    const data = await apiRequest<StaffMember[]>('/staff', {
      method: 'GET',
    });
    return Array.isArray(data) ? data : [];
  },

  async create(dto: CreateStaffDto): Promise<StaffMember> {
    return apiRequest<StaffMember>('/staff', {
      method: 'POST',
      body: {
        name: dto.name.trim(),
        email: dto.email.trim().toLowerCase(),
        role: dto.role,
        password: dto.password,
      },
    });
  },

  async update(id: string, dto: UpdateStaffDto): Promise<StaffMember> {
    return apiRequest<StaffMember>(`/staff/${id}`, {
      method: 'PATCH',
      body: dto,
    });
  },

  async revoke(id: string): Promise<{ id: string }> {
    return apiRequest<{ id: string }>(`/staff/${id}`, {
      method: 'DELETE',
    });
  },
};
