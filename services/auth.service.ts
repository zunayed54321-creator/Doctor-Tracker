import {
  apiRequest,
  clearStoredSession,
  getAuthToken,
  setAuthToken,
  USER_STORAGE_KEY,
} from '@/lib/api-client';
import type {
  AuthResponse,
  AuthUser,
  LoginCredentials,
  UpdatePasswordDto,
} from '@/types';

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const res = await apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: {
        email: credentials.email.trim().toLowerCase(),
        password: credentials.password,
      },
      skipAuthRedirect: true,
    });

    if (!res?.token || !res?.user) {
      throw new Error('Unexpected authentication response from server.');
    }

    setAuthToken(res.token);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(res.user));
    }
    return res;
  },

  async me(): Promise<AuthUser> {
    const user = await apiRequest<AuthUser>('/auth/me', {
      method: 'GET',
    });

    if (typeof window !== 'undefined') {
      window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    }
    return user;
  },

  async logout(): Promise<void> {
    const hasToken = Boolean(getAuthToken());
    if (hasToken) {
      try {
        await apiRequest<{ loggedOut?: boolean }>('/auth/logout', {
          method: 'POST',
          skipAuthRedirect: true,
        });
      } catch {
        // Proceed with local session cleanup even if token already expired
      }
    }

    clearStoredSession();
  },

  async updatePassword(dto: UpdatePasswordDto): Promise<AuthResponse> {
    const res = await apiRequest<AuthResponse>('/auth/password', {
      method: 'PUT',
      body: {
        currentPassword: dto.currentPassword,
        newPassword: dto.newPassword,
      },
      skipAuthRedirect: true,
    });

    if (res?.token && res?.user) {
      setAuthToken(res.token);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(res.user));
      }
    }

    return res;
  },

  getStoredUser(): AuthUser | null {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem(USER_STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  },
};
