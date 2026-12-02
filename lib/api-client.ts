/**
 * Centralized API Client for the standalone Node.js + Express + MongoDB REST API.
 * Reads `process.env.NEXT_PUBLIC_API_URL`, normalizes `/api` paths cleanly,
 * unwraps `{ success, message, data, pagination }` envelopes, and handles HTTP 401 session expiry.
 */

import type { PaginatedResponse, PaginationMeta } from '@/types';

const RAW_API_URL = process.env.NEXT_PUBLIC_API_URL?.trim() || '';

export function normalizeApiBaseUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim().replace(/\/+$/, '');
  if (!trimmed || trimmed.includes('MY_API_URL')) {
    return '';
  }
  const withoutApiSuffix = trimmed.replace(/\/api$/i, '');
  return `${withoutApiSuffix}/api`;
}

export const API_BASE_URL = normalizeApiBaseUrl(RAW_API_URL);
export const IS_API_CONFIGURED = Boolean(API_BASE_URL);

export class ApiClientError extends Error {
  status: number;
  code?: string;
  details?: unknown;

  constructor(message: string, status = 500, code?: string, details?: unknown) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const TOKEN_STORAGE_KEY = 'medtrack_auth_token';
export const USER_STORAGE_KEY = 'medtrack_auth_user';

type UnauthorizedListener = () => void;
const unauthorizedListeners = new Set<UnauthorizedListener>();

export function subscribeUnauthorized(
  listener: UnauthorizedListener
): () => void {
  unauthorizedListeners.add(listener);
  return () => {
    unauthorizedListeners.delete(listener);
  };
}

function notifyUnauthorized(): void {
  unauthorizedListeners.forEach((listener) => {
    try {
      listener();
    } catch {
      // Ignore individual subscriber failures
    }
  });
}

export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setAuthToken(token: string | null): void {
  if (typeof window === 'undefined') return;
  if (token) {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export function clearStoredSession(): void {
  setAuthToken(null);
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(USER_STORAGE_KEY);
  }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  params?: Record<string, string | number | undefined | null>;
  timeoutMs?: number;
  skipAuthRedirect?: boolean;
}

interface BackendEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
  pagination?: PaginationMeta;
  errors?: Array<{ field?: string; message?: string }>;
}

function isBackendEnvelope<T>(payload: unknown): payload is BackendEnvelope<T> {
  return (
    typeof payload === 'object' &&
    payload !== null &&
    'success' in payload &&
    'data' in payload
  );
}

export function buildApiUrl(
  path: string,
  params?: Record<string, string | number | undefined | null>
): string {
  if (!API_BASE_URL) {
    throw new ApiClientError(
      'Backend API URL is not configured. Set NEXT_PUBLIC_API_URL to your Express backend URL.',
      0,
      'API_NOT_CONFIGURED'
    );
  }

  const normalizedPath = path
    .trim()
    .replace(/^\/+/, '')
    .replace(/^api\/?/i, '');
  const cleanPath = normalizedPath ? `/${normalizedPath}` : '';
  const url = new URL(`${API_BASE_URL}${cleanPath}`);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    });
  }

  return url.toString();
}

function extractErrorMessage(payload: unknown, status: number): string {
  if (typeof payload === 'object' && payload !== null) {
    const record = payload as {
      message?: unknown;
      errors?: Array<{ field?: string; message?: string }>;
    };
    if (Array.isArray(record.errors) && record.errors.length > 0) {
      const firstDetail = record.errors.find((e) => e?.message)?.message;
      if (firstDetail) {
        return firstDetail;
      }
    }
    if (typeof record.message === 'string' && record.message.trim()) {
      return record.message;
    }
  }
  return `Request failed with status ${status}`;
}

async function executeRequest(
  path: string,
  options: RequestOptions = {}
): Promise<unknown> {
  const {
    body,
    params,
    headers,
    timeoutMs = 15000,
    skipAuthRedirect = false,
    ...rest
  } = options;

  const targetUrl = buildApiUrl(path, params);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const token = getAuthToken();
  const requestHeaders = new Headers(headers);
  if (!requestHeaders.has('Content-Type') && body !== undefined) {
    requestHeaders.set('Content-Type', 'application/json');
  }
  if (token && !requestHeaders.has('Authorization')) {
    requestHeaders.set('Authorization', `Bearer ${token}`);
  }

  try {
    const response = await fetch(targetUrl, {
      ...rest,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const contentType = response.headers.get('content-type');
    const isJson = Boolean(
      contentType && contentType.includes('application/json')
    );
    const payload = isJson ? await response.json() : await response.text();

    if (!response.ok) {
      const message = extractErrorMessage(payload, response.status);
      if (response.status === 401 && !skipAuthRedirect) {
        clearStoredSession();
        notifyUnauthorized();
      }
      throw new ApiClientError(message, response.status, undefined, payload);
    }

    return payload;
  } catch (err) {
    if (err instanceof ApiClientError) {
      throw err;
    }
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiClientError('API request timed out', 408, 'TIMEOUT');
    }
    throw new ApiClientError(
      err instanceof Error ? err.message : 'Unable to reach backend API',
      0,
      'NETWORK_ERROR'
    );
  } finally {
    clearTimeout(timer);
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const payload = await executeRequest(path, options);
  if (isBackendEnvelope<T>(payload)) {
    return payload.data;
  }
  return payload as T;
}

export async function apiPaginatedRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<PaginatedResponse<T>> {
  const payload = await executeRequest(path, options);

  if (isBackendEnvelope<T[]>(payload)) {
    const rows = Array.isArray(payload.data) ? payload.data : [];
    const pagination = payload.pagination;
    return {
      data: rows,
      meta: {
        page: pagination?.page ?? 1,
        limit: pagination?.limit ?? (rows.length || 10),
        total: pagination?.total ?? rows.length,
        totalPages: pagination?.totalPages ?? 1,
        hasNextPage: pagination?.hasNextPage,
        hasPrevPage: pagination?.hasPrevPage,
      },
    };
  }

  if (
    typeof payload === 'object' &&
    payload !== null &&
    'data' in payload &&
    'meta' in payload
  ) {
    return payload as PaginatedResponse<T>;
  }

  const rows = Array.isArray(payload) ? (payload as T[]) : [];
  return {
    data: rows,
    meta: {
      page: 1,
      limit: rows.length || 10,
      total: rows.length,
      totalPages: 1,
    },
  };
}
