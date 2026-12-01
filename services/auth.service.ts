import {
  apiRequest,
  getAuthToken,
  isUsingDemoFallback,
  setAuthToken,
} from '@/lib/api-client';
import { DEMO_ADMIN_USER } from '@/lib/demo-data';
import type { AuthResponse, AuthUser, LoginCredentials } from '@/types';

const USER_STORAGE_KEY = 'medtrack_auth_user';

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    if (isUsingDemoFallback()) {
      await new Promise((r) => setTimeout(r, 450));
      if (!credentials.email.includes('@') || credentials.password.length < 4) {
        throw new Error('Invalid email or password format.');
      }
      const demoResponse: AuthResponse = {
        token: 'demo-session-token-preview-only',
        user: {
          ...DEMO_ADMIN_USER,
          email: credentials.email,
        },
      };
      setAuthToken(demoResponse.token);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(
          USER_STORAGE_KEY,
          JSON.stringify(demoResponse.user)
        );
      }
      return demoResponse;
    }

    const res = await apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: credentials,
    });
    setAuthToken(res.token);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(res.user));
    }
    return res;
  },

  async me(): Promise<AuthUser> {
    if (isUsingDemoFallback()) {
      return this.getStoredUser() ?? DEMO_ADMIN_USER;
    }

    const user = await apiRequest<AuthUser>('/auth/me', {
      method: 'GET',
    });
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    }
    return user;
  },

  async loginDemoAdmin(): Promise<AuthResponse> {
    const demoResponse: AuthResponse = {
      token: 'demo-session-token-preview-only',
      user: DEMO_ADMIN_USER,
    };
    setAuthToken(demoResponse.token);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(
        USER_STORAGE_KEY,
        JSON.stringify(demoResponse.user)
      );
      window.sessionStorage.setItem('medtrack_demo_mode', 'true');
    }
    return demoResponse;
  },

  async logout(): Promise<void> {
    const hasToken = Boolean(getAuthToken());
    if (!isUsingDemoFallback() && hasToken) {
      try {
        await apiRequest<{ success?: boolean }>('/auth/logout', {
          method: 'POST',
        });
      } catch {
        // Proceed with client session cleanup even if backend token already expired
      }
    }

    setAuthToken(null);
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(USER_STORAGE_KEY);
    }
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
