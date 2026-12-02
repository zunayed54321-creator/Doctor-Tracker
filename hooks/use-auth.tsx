'use client';

import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { Activity, Loader2 } from 'lucide-react';
import { authService } from '@/services/auth.service';
import {
  clearStoredSession,
  getAuthToken,
  subscribeUnauthorized,
} from '@/lib/api-client';
import type { AuthUser, LoginCredentials, UpdatePasswordDto } from '@/types';

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
  updatePassword: (dto: UpdatePasswordDto) => Promise<void>;
}

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined);

const PUBLIC_ROUTES = new Set(['/login']);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();

  const [user, setUser] = React.useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  const isPublicRoute = PUBLIC_ROUTES.has(pathname ?? '');

  // Verify existing JWT session against GET /api/auth/me on initial mount
  React.useEffect(() => {
    let active = true;

    async function verifySession() {
      const token = getAuthToken();
      if (!token) {
        clearStoredSession();
        if (active) {
          setUser(null);
          setIsLoading(false);
        }
        return;
      }

      try {
        const verifiedUser = await authService.me();
        if (active) {
          setUser(verifiedUser);
          setIsLoading(false);
        }
      } catch {
        clearStoredSession();
        if (active) {
          setUser(null);
          setIsLoading(false);
        }
      }
    }

    void verifySession();

    return () => {
      active = false;
    };
  }, []);

  // Listen for HTTP 401 responses from any API request and force re-authentication
  React.useEffect(() => {
    return subscribeUnauthorized(() => {
      clearStoredSession();
      setUser(null);
      setIsLoading(false);
      queryClient.clear();
      if (pathname !== '/login') {
        router.replace('/login');
      }
    });
  }, [pathname, queryClient, router]);

  // Enforce route protection for authenticated routes and redirect signed-in admins away from /login
  React.useEffect(() => {
    if (isLoading) return;

    if (!user && !isPublicRoute) {
      router.replace('/login');
      return;
    }

    if (user && isPublicRoute) {
      router.replace('/dashboard');
    }
  }, [isLoading, user, isPublicRoute, router]);

  const login = React.useCallback(
    async (credentials: LoginCredentials) => {
      const res = await authService.login(credentials);
      queryClient.clear();
      setUser(res.user);
      setIsLoading(false);
      router.replace('/dashboard');
    },
    [queryClient, router]
  );

  const logout = React.useCallback(async () => {
    await authService.logout();
    setUser(null);
    queryClient.clear();
    router.replace('/login');
  }, [queryClient, router]);

  const updatePassword = React.useCallback(async (dto: UpdatePasswordDto) => {
    const res = await authService.updatePassword(dto);
    if (res?.user) {
      setUser(res.user);
    }
  }, []);

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      logout,
      updatePassword,
    }),
    [user, isLoading, login, logout, updatePassword]
  );

  const showProtectedGate = !isPublicRoute && (isLoading || !user);

  return (
    <AuthContext.Provider value={value}>
      {showProtectedGate ? (
        <div className="min-h-screen bg-[#F4F5F7] flex flex-col items-center justify-center p-6 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1E2022] text-white shadow-sm mb-4">
            <Activity className="h-5 w-5" />
          </div>
          <div className="flex items-center gap-2 text-sm font-medium text-[#0F172A]">
            <Loader2 className="h-4 w-4 animate-spin text-[#1D56DB]" />
            <span>
              {isLoading
                ? 'Verifying administrator session...'
                : 'Redirecting to sign in...'}
            </span>
          </div>
        </div>
      ) : (
        children
      )}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
