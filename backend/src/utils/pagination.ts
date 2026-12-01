import { PaginationMetadata } from '../types';

export interface PaginationParams {
  page: number;
  limit: number;
  skip: number;
}

export function parsePagination(
  pageInput?: number,
  limitInput?: number,
  maxLimit = 100
): PaginationParams {
  const page = Number.isFinite(pageInput) && (pageInput ?? 0) >= 1 ? Math.floor(pageInput!) : 1;
  const rawLimit =
    Number.isFinite(limitInput) && (limitInput ?? 0) >= 1 ? Math.floor(limitInput!) : 10;
  const limit = Math.min(rawLimit, maxLimit);
  const skip = (page - 1) * limit;

  return { page, limit, skip };
}

export function buildPaginationMeta(
  total: number,
  page: number,
  limit: number
): PaginationMetadata {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    total,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}
