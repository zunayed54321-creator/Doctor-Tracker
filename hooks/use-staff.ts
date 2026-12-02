'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { staffService } from '@/services/staff.service';
import type { CreateStaffDto, UpdateStaffDto } from '@/types';

export const staffKeys = {
  all: ['staff'] as const,
  list: () => [...staffKeys.all, 'list'] as const,
};

export function useStaff() {
  return useQuery({
    queryKey: staffKeys.list(),
    queryFn: () => staffService.list(),
    retry: false,
  });
}

export function useGrantStaffAccess() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreateStaffDto) => staffService.create(dto),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: staffKeys.all });
      toast.success(`Access granted to ${created.name}`, {
        description: `Assigned role: ${created.role}`,
      });
    },
    onError: (err: Error) => {
      toast.error('Failed to grant access', {
        description: err.message,
      });
    },
  });
}

export function useUpdateStaffAccess() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateStaffDto }) =>
      staffService.update(id, dto),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: staffKeys.all });
      toast.success(`Updated permissions for ${updated.name}`, {
        description: `${updated.role} · ${updated.status}`,
      });
    },
    onError: (err: Error) => {
      toast.error('Failed to update staff permissions', {
        description: err.message,
      });
    },
  });
}

export function useRevokeStaffAccess() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => staffService.revoke(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: staffKeys.all });
      toast.success('Staff access revoked');
    },
    onError: (err: Error) => {
      toast.error('Failed to revoke access', {
        description: err.message,
      });
    },
  });
}
