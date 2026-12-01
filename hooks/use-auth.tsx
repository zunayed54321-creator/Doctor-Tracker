'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/services/auth.service';
import { DEMO_ADMIN_USER } from '@/lib/demo-data';
import { getAuthToken, isUsingDemoFallback, setAuthToken } from '@/lib/api-client';
import type { AuthUser, LoginCredentials } from '@/types';

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  isDemoMode: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  loginAsDemoAdmin: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined);

const subscribeNoop = () => () => {};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [userOverride, setUserOverride] = React.useState<
    AuthUser | null | undefined
  >(undefined);
  const router = useRouter();

  const isHydrated = React.useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );

  const isDemoMode = React.useSyncExternalStore(
    subscribeNoop,
    () => isUsingDemoFallback(),
    () => true
  );

  // Sync authenticated session with GET /api/auth/me when connected to external backend
  React.useEffect(() => {
    if (!isHydrated || isDemoMode) return;
    const token = getAuthToken();
    if (!token) return;

    let active = true;
    authService
      .me()
      .then((me) => {
        if (active) setUserOverride(me);
      })
      .catch(() => {
        if (active) {
          setAuthToken(null);
          setUserOverride(null);
        }
      });

    return () => {
      active = false;
    };
  }, [isHydrated, isDemoMode]);

  const resolvedUser = React.useMemo<AuthUser | null>(() => {
    if (!isHydrated) return null;
    if (userOverride !== undefined) return userOverride;

    const stored = authService.getStoredUser();
    if (stored) return stored;

    const signedOutFlag =
      typeof window !== 'undefined' &&
      window.sessionStorage.getItem('medtrack_signed_out') === 'true';

    if (isDemoMode && !signedOutFlag) {
      setAuthToken('demo-session-token-preview-only');
      return DEMO_ADMIN_USER;
    }

    return null;
  }, [isHydrated, isDemoMode, userOverride]);

  const login = React.useCallback(
    async (credentials: LoginCredentials) => {
      const res = await authService.login(credentials);
      if (typeof window !== 'undefined') {
        window.sessionStorage.removeItem('medtrack_signed_out');
      }
      setUserOverride(res.user);
      router.push('/dashboard');
    },
    [router]
  );

  const loginAsDemoAdmin = React.useCallback(async () => {
    const res = await authService.loginDemoAdmin();
    if (typeof window !== 'undefined') {
      window.sessionStorage.removeItem('medtrack_signed_out');
    }
    setUserOverride(res.user);
    router.push('/dashboard');
  }, [router]);

  const logout = React.useCallback(async () => {
    await authService.logout();
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem('medtrack_signed_out', 'true');
    }
    setUserOverride(null);
    router.push('/login');
  }, [router]);

  const value = React.useMemo(
    () => ({
      user: resolvedUser,
      isLoading: !isHydrated,
      isDemoMode,
      login,
      loginAsDemoAdmin,
      logout,
    }),
    [resolvedUser, isHydrated, isDemoMode, login, loginAsDemoAdmin, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
