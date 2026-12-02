import { Request } from 'express';

export type StaffRole =
  | 'Hospital Manager'
  | 'Medical Coordinator'
  | 'Registration Officer';

export type UserRole = 'admin' | StaffRole;

export type StaffStatus = 'Active' | 'Suspended';

export interface AuthenticatedAdmin {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status?: StaffStatus;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedAdmin;
  token?: string;
}

export interface PaginationMetadata {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ApiErrorDetail {
  field?: string;
  message: string;
}
