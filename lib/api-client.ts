/**
 * Centralized API Client for External Node.js + Express + MongoDB Backend
 * Reads `process.env.NEXT_PUBLIC_API_URL`.
 * Falls back cleanly to isolated demo mode when `NEXT_PUBLIC_API_URL` is unset
 * or points to the unconfigured example placeholder.
 */

const RAW_API_URL = process.env.NEXT_PUBLIC_API_URL?.trim() || '';

export const API_BASE_URL = RAW_API_URL.replace(/\/+$/, '');

// Determine if an external backend is explicitly configured for live HTTP requests
export const HAS_EXTERNAL_API =
  Boolean(API_BASE_URL) &&
  !API_BASE_URL.includes('MY_API_URL') &&
  typeof window !== 'undefined' &&
  // Only attempt localhost:5000 if explicitly enabled via runtime config or non-preview host
  !(
    API_BASE_URL === 'http://localhost:5000/api' &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1'
  );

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

const TOKEN_STORAGE_KEY = 'medtrack_auth_token';

export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setAuthToken(token: string | null) {
  if (typeof window === 'undefined') return;
  if (token) {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  params?: Record<string, string | number | undefined | null>;
  timeoutMs?: number;
}

function buildUrl(
  path: string,
  params?: Record<string, string | number | undefined | null>
): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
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

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { body, params, headers, timeoutMs = 12000, ...rest } = options;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const token = getAuthToken();
  const requestHeaders = new Headers(headers);
  if (!requestHeaders.has('Content-Type') && body !== undefined) {
    requestHeaders.set('Content-Type', 'application/json');
  }
  if (token) {
    requestHeaders.set('Authorization', `Bearer ${token}`);
  }

  try {
    const response = await fetch(buildUrl(path, params), {
      ...rest,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const contentType = response.headers.get('content-type');
    const isJson = contentType && contentType.includes('application/json');
    const payload = isJson ? await response.json() : await response.text();

    if (!response.ok) {
      const message =
        typeof payload === 'object' && payload !== null && 'message' in payload
          ? String((payload as { message: unknown }).message)
          : `Request failed with status ${response.status}`;
      throw new ApiClientError(message, response.status, undefined, payload);
    }

    return payload as T;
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

export function isUsingDemoFallback(): boolean {
  if (!API_BASE_URL) return true;
  if (typeof window !== 'undefined') {
    const modeOverride = window.sessionStorage.getItem('medtrack_demo_mode');
    if (modeOverride === 'true') return true;
  }
  return !HAS_EXTERNAL_API;
}
