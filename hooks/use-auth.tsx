'use client';

import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { MedTrackSplash } from '@/components/shared/medtrack-splash';
import { dashboardKeys } from '@/hooks/use-dashboard';
import {
  clearStoredSession,
  getAuthToken,
  subscribeUnauthorized,
} from '@/lib/api-client';
import { authService } from '@/services/auth.service';
import { dashboardService } from '@/services/dashboard.service';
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
const MIN_SPLASH_MS = 2700;
const PREFETCH_TIMEOUT_MS = 4000;

function waitFor(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();

  const [user, setUser] = React.useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isBooting, setIsBooting] = React.useState(true);
  const [isTransitioning, setIsTransitioning] = React.useState(false);

  const isPublicRoute = PUBLIC_ROUTES.has(pathname ?? '');

  const prefetchDashboardData = React.useCallback(async () => {
    const prefetchAll = Promise.allSettled([
      queryClient.prefetchQuery({
        queryKey: dashboardKeys.stats({ specialization: 'All' }),
        queryFn: () => dashboardService.getStats({ specialization: 'All' }),
      }),
      queryClient.prefetchQuery({
        queryKey: dashboardKeys.recentActivity({
          specialization: 'All',
          limit: 6,
        }),
        queryFn: () =>
          dashboardService.getRecentActivity({
            specialization: 'All',
            limit: 6,
          }),
      }),
      queryClient.prefetchQuery({
        queryKey: dashboardKeys.recentActivity({ limit: 4 }),
        queryFn: () => dashboardService.getRecentActivity({ limit: 4 }),
      }),
    ]);

    await Promise.race([prefetchAll, waitFor(PREFETCH_TIMEOUT_MS)]);
  }, [queryClient]);

  // Verify existing JWT session against GET /api/auth/me on initial mount/reload
  React.useEffect(() => {
    let active = true;

    async function verifySession() {
      const minBootDelay = waitFor(MIN_SPLASH_MS);
      const token = getAuthToken();

      if (!token) {
        clearStoredSession();
        await minBootDelay;
        if (active) {
          setUser(null);
          setIsLoading(false);
          setIsBooting(false);
        }
        return;
      }

      try {
        const verifiedUser = await authService.me();
        if (active) {
          setUser(verifiedUser);
          setIsLoading(false);
        }
        await Promise.all([minBootDelay, prefetchDashboardData()]);
        if (active) {
          setIsBooting(false);
        }
      } catch {
        clearStoredSession();
        await minBootDelay;
        if (active) {
          setUser(null);
          setIsLoading(false);
          setIsBooting(false);
        }
      }
    }

    void verifySession();

    return () => {
      active = false;
    };
  }, [prefetchDashboardData]);

  // Listen for HTTP 401 responses from any API request and force re-authentication
  React.useEffect(() => {
    return subscribeUnauthorized(() => {
      clearStoredSession();
      setUser(null);
      setIsLoading(false);
      setIsTransitioning(false);
      queryClient.clear();
      if (pathname !== '/login') {
        router.replace('/login');
      }
    });
  }, [pathname, queryClient, router]);

  // Enforce route protection for authenticated routes and redirect signed-in admins away from /login
  React.useEffect(() => {
    if (isLoading || isTransitioning) return;

    if (!user && !isPublicRoute) {
      router.replace('/login');
      return;
    }

    if (user && isPublicRoute) {
      router.replace('/dashboard');
    }
  }, [isLoading, isTransitioning, user, isPublicRoute, router]);

  // Dismiss post-login splash only after the destination route is mounted
  React.useEffect(() => {
    if (!isTransitioning || isPublicRoute) return;

    const frame = window.requestAnimationFrame(() => {
      setIsTransitioning(false);
    });

    return () => {
      window.cancelAnimationFrame(frame);
    };
  }, [isTransitioning, isPublicRoute]);

  const login = React.useCallback(
    async (credentials: LoginCredentials) => {
      const res = await authService.login(credentials);
      setIsTransitioning(true);
      queryClient.clear();
      router.prefetch('/dashboard');

      try {
        await Promise.all([waitFor(MIN_SPLASH_MS), prefetchDashboardData()]);
        setUser(res.user);
        setIsLoading(false);
        router.replace('/dashboard');
      } catch (err) {
        setIsTransitioning(false);
        throw err;
      }
    },
    [prefetchDashboardData, queryClient, router]
  );

  const logout = React.useCallback(async () => {
    await authService.logout();
    setUser(null);
    setIsTransitioning(false);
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

  const canRenderChildren = isPublicRoute || Boolean(user);
  const showSplash =
    isBooting ||
    isTransitioning ||
    (isLoading && !isPublicRoute) ||
    (!user && !isPublicRoute) ||
    (Boolean(user) && isPublicRoute);

  return (
    <AuthContext.Provider value={value}>
      <MedTrackSplash visible={showSplash} />
      {canRenderChildren ? children : null}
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
