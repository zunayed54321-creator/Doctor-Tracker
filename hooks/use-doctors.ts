'use client';

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { doctorsService } from '@/services/doctors.service';
import type {
  CreateDoctorDto,
  CreatePatientDto,
  DoctorQueryParams,
  UpdateDoctorDto,
} from '@/types';

export const doctorKeys = {
  all: ['doctors'] as const,
  lists: () => [...doctorKeys.all, 'list'] as const,
  list: (params: DoctorQueryParams) => [...doctorKeys.lists(), params] as const,
  details: () => [...doctorKeys.all, 'detail'] as const,
  detail: (id: string) => [...doctorKeys.details(), id] as const,
  patients: (id: string) => [...doctorKeys.detail(id), 'patients'] as const,
};

export function useDoctors(params: DoctorQueryParams = {}) {
  return useQuery({
    queryKey: doctorKeys.list(params),
    queryFn: () => doctorsService.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useDoctor(id: string) {
  return useQuery({
    queryKey: doctorKeys.detail(id),
    queryFn: () => doctorsService.getById(id),
    enabled: Boolean(id),
  });
}

export function useDoctorPatients(doctorId: string) {
  return useQuery({
    queryKey: doctorKeys.patients(doctorId),
    queryFn: () => doctorsService.getPatients(doctorId),
    enabled: Boolean(doctorId),
  });
}

export function useCreateDoctor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreateDoctorDto) => doctorsService.create(dto),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: doctorKeys.all });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success(`${created.name} added to directory`);
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to create doctor');
    },
  });
}

export function useUpdateDoctor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateDoctorDto }) =>
      doctorsService.update(id, dto),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: doctorKeys.all });
      queryClient.invalidateQueries({ queryKey: doctorKeys.detail(updated.id) });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success(`${updated.name} profile updated`);
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to update doctor');
    },
  });
}

export function useDeleteDoctor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => doctorsService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: doctorKeys.all });
      queryClient.invalidateQueries({ queryKey: ['patients'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Doctor removed from directory');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to delete doctor');
    },
  });
}

export function useAssignExistingPatient(doctorId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (patientId: string) =>
      doctorsService.assignExistingPatient(doctorId, patientId),
    onSuccess: (patient) => {
      queryClient.invalidateQueries({ queryKey: doctorKeys.detail(doctorId) });
      queryClient.invalidateQueries({ queryKey: doctorKeys.patients(doctorId) });
      queryClient.invalidateQueries({ queryKey: doctorKeys.lists() });
      queryClient.invalidateQueries({ queryKey: ['patients'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success(`${patient.name} assigned to doctor`);
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to assign patient');
    },
  });
}

export function useCreateAndAssignPatient(doctorId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: Omit<CreatePatientDto, 'assignedDoctorId'>) =>
      doctorsService.createAndAssignPatient(doctorId, dto),
    onSuccess: (patient) => {
      queryClient.invalidateQueries({ queryKey: doctorKeys.detail(doctorId) });
      queryClient.invalidateQueries({ queryKey: doctorKeys.patients(doctorId) });
      queryClient.invalidateQueries({ queryKey: doctorKeys.lists() });
      queryClient.invalidateQueries({ queryKey: ['patients'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success(`${patient.name} registered and assigned`);
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to register patient');
    },
  });
}

export function useRemovePatientFromDoctor(doctorId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (patientId: string) =>
      doctorsService.removePatientFromDoctor(doctorId, patientId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: doctorKeys.detail(doctorId) });
      queryClient.invalidateQueries({ queryKey: doctorKeys.patients(doctorId) });
      queryClient.invalidateQueries({ queryKey: doctorKeys.lists() });
      queryClient.invalidateQueries({ queryKey: ['patients'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Patient unassigned from doctor');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to unassign patient');
    },
  });
}
