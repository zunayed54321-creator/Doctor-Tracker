import { Request } from 'express';

export interface AuthenticatedAdmin {
  id: string;
  name: string;
  email: string;
  role: 'admin';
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
