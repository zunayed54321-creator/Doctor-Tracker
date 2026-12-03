'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Activity,
  Bell,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Stethoscope,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ImageWithFallback } from '@/components/shared/image-with-fallback';
import { MedTrackAnimatedLogo } from '@/components/shared/medtrack-logo';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { useRecentActivity } from '@/hooks/use-dashboard';
import { doctorsService } from '@/services/doctors.service';
import { patientsService } from '@/services/patients.service';

const WORKSPACE_TRANSITION_MS = 1650;

interface WorkspaceTransitionState {
  active: boolean;
  targetPath: string | null;
}

let workspaceTransitionState: WorkspaceTransitionState = {
  active: false,
  targetPath: null,
};
let workspaceTransitionTimer: ReturnType<typeof setTimeout> | null = null;
const workspaceTransitionListeners = new Set<() => void>();

function emitWorkspaceTransition() {
  workspaceTransitionListeners.forEach((listener) => listener());
}

function subscribeWorkspaceTransition(listener: () => void) {
  workspaceTransitionListeners.add(listener);
  return () => {
    workspaceTransitionListeners.delete(listener);
  };
}

function getWorkspaceTransitionSnapshot() {
  return workspaceTransitionState;
}

function startWorkspaceTransition(targetPath: string) {
  if (workspaceTransitionTimer) {
    clearTimeout(workspaceTransitionTimer);
  }
  workspaceTransitionState = {
    active: true,
    targetPath,
  };
  emitWorkspaceTransition();

  workspaceTransitionTimer = setTimeout(() => {
    workspaceTransitionState = {
      active: false,
      targetPath: null,
    };
    workspaceTransitionTimer = null;
    emitWorkspaceTransition();
  }, WORKSPACE_TRANSITION_MS);
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface AppShellProps {
  title: string;
  breadcrumbs?: BreadcrumbItem[];
  children: React.ReactNode;
  headerActions?: React.ReactNode;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  disableScroll?: boolean;
}

const PRIMARY_NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/doctors', label: 'Doctors', icon: Stethoscope },
  { href: '/patients', label: 'Patients', icon: Users },
];

const SECONDARY_NAV_ITEMS = [
  { href: '/access-control', label: 'Access Control', icon: ShieldCheck },
  { href: '/settings', label: 'Settings', icon: Settings },
];

function buildMobileBubbleNavPath(width: number): string {
  const safeWidth = Math.max(width, 220);
  const height = 56;
  const yTop = 0;
  const yBottom = height;
  const rPill = height / 2;
  const xLeft = rPill;
  const xRight = safeWidth - rPill;

  const cx = safeWidth / 2;
  const buttonRadius = 24; // 48px circular center button (h-12 w-12)
  const buttonGap = 3; // exact 3px clearance around the center button
  const rCutout = buttonRadius + buttonGap; // 27px cutout radius
  const yButtonCenter = 8; // button sits at -mt-4 (-16px), center at 8px

  const rCorner = 8; // exact 8px rounded corners on both sides of the button cutout
  const yCornerCenter = yTop + rCorner; // 8px

  const centerDist = rCutout + rCorner; // 35px
  const dy = yButtonCenter - yCornerCenter; // 0px
  const dx = Math.sqrt(Math.max(0, centerDist * centerDist - dy * dy));

  const leftTopX = cx - dx;
  const rightTopX = cx + dx;

  const ratio = rCutout / centerDist;
  const leftJoinX = cx - dx * ratio;
  const rightJoinX = cx + dx * ratio;
  const joinY = yButtonCenter - dy * ratio;

  const cutoutLargeArc = yButtonCenter > yCornerCenter ? 1 : 0;
  const fmt = (n: number) => Number(n.toFixed(3));

  return [
    `M ${fmt(xLeft)} ${fmt(yTop)}`,
    `L ${fmt(leftTopX)} ${fmt(yTop)}`,
    `A ${rCorner} ${rCorner} 0 0 1 ${fmt(leftJoinX)} ${fmt(joinY)}`,
    `A ${rCutout} ${rCutout} 0 ${cutoutLargeArc} 0 ${fmt(rightJoinX)} ${fmt(joinY)}`,
    `A ${rCorner} ${rCorner} 0 0 1 ${fmt(rightTopX)} ${fmt(yTop)}`,
    `L ${fmt(xRight)} ${fmt(yTop)}`,
    `A ${rPill} ${rPill} 0 0 1 ${fmt(xRight)} ${fmt(yBottom)}`,
    `L ${fmt(xLeft)} ${fmt(yBottom)}`,
    `A ${rPill} ${rPill} 0 0 1 ${fmt(xLeft)} ${fmt(yTop)}`,
    'Z',
  ].join(' ');
}

export function AppShell({
  title,
  breadcrumbs = [],
  children,
  headerActions,
  searchValue,
  onSearchChange,
  disableScroll = false,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = React.useState(false);
  const [globalSearch, setGlobalSearch] = React.useState('');
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [debouncedQuery, setDebouncedQuery] = React.useState('');
  const searchContainerRef = React.useRef<HTMLDivElement>(null);
  const mobileNavRef = React.useRef<HTMLElement>(null);
  const [mobileNavWidth, setMobileNavWidth] = React.useState(360);
  const [seenAlertIds, setSeenAlertIds] = React.useState<Set<string>>(
    () => new Set()
  );

  React.useEffect(() => {
    const navEl = mobileNavRef.current;
    if (!navEl) return;

    const updateWidth = () => {
      const measured = Number(navEl.getBoundingClientRect().width.toFixed(2));
      if (measured > 0) {
        setMobileNavWidth(measured);
      }
    };

    updateWidth();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateWidth);
      observer.observe(navEl);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const mobileBubblePath = React.useMemo(
    () => buildMobileBubbleNavPath(mobileNavWidth),
    [mobileNavWidth]
  );

  // Quick-add chooser state and full-page navigation helper
  const [quickAddMenuOpen, setQuickAddMenuOpen] = React.useState(false);

  const transitionSnapshot = React.useSyncExternalStore(
    subscribeWorkspaceTransition,
    getWorkspaceTransitionSnapshot,
    getWorkspaceTransitionSnapshot
  );

  const activeNavPathname = transitionSnapshot.targetPath ?? pathname;

  const handleSidebarNavClick = React.useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      if (
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        e.button !== 0
      ) {
        return;
      }
      e.preventDefault();
      startWorkspaceTransition(href);
      if (pathname !== href) {
        router.push(href);
      }
    },
    [pathname, router]
  );

  const navigateToCreate = React.useCallback(
    (targetPath: '/doctors/new' | '/patients/new') => {
      setQuickAddMenuOpen(false);
      const returnPath =
        pathname &&
        pathname !== '/doctors/new' &&
        pathname !== '/patients/new'
          ? pathname
          : '/dashboard';
      startWorkspaceTransition(targetPath);
      router.push(`${targetPath}?returnTo=${encodeURIComponent(returnPath)}`);
    },
    [pathname, router]
  );

  const { data: recentActivityResp } = useRecentActivity({ limit: 4 });
  const recentAlerts = recentActivityResp?.timeline ?? [];
  const unreadCount = recentAlerts.filter(
    (item) => !seenAlertIds.has(`${item.type}-${item.id}`)
  ).length;

  const isDoctorsRoute = pathname === '/doctors';
  const isPatientsRoute = pathname === '/patients';
  const isScopedDirectory = isDoctorsRoute || isPatientsRoute;
  const activeSearch =
    onSearchChange !== undefined ? (searchValue ?? '') : globalSearch;

  const trimmedSearch = activeSearch.trim();

  React.useEffect(() => {
    if (isScopedDirectory || !trimmedSearch) {
      return;
    }
    const timer = window.setTimeout(() => {
      setDebouncedQuery(trimmedSearch);
    }, 150);
    return () => window.clearTimeout(timer);
  }, [trimmedSearch, isScopedDirectory]);

  const effectiveSearchQuery =
    !isScopedDirectory && trimmedSearch.length > 0 ? debouncedQuery : '';

  React.useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setSearchOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const showDashboardDropdown =
    !isScopedDirectory && searchOpen && trimmedSearch.length > 0;

  const { data: matchedDoctorsResp, isFetching: fetchingDoctors } = useQuery({
    queryKey: ['global-search', 'doctors', effectiveSearchQuery],
    queryFn: () =>
      doctorsService.list({ search: effectiveSearchQuery, page: 1, limit: 5 }),
    enabled: effectiveSearchQuery.length > 0,
  });

  const { data: matchedPatientsResp, isFetching: fetchingPatients } = useQuery({
    queryKey: ['global-search', 'patients', effectiveSearchQuery],
    queryFn: () =>
      patientsService.list({ search: effectiveSearchQuery, page: 1, limit: 5 }),
    enabled: effectiveSearchQuery.length > 0,
  });

  const matchedDoctors = matchedDoctorsResp?.data ?? [];
  const matchedPatients = matchedPatientsResp?.data ?? [];
  const totalDoctorMatches = matchedDoctorsResp?.meta.total ?? 0;
  const totalPatientMatches = matchedPatientsResp?.meta.total ?? 0;
  const isSearching =
    (trimmedSearch !== effectiveSearchQuery && trimmedSearch.length > 0) ||
    fetchingDoctors ||
    fetchingPatients;

  const handleSearchInputChange = (val: string) => {
    if (onSearchChange) {
      onSearchChange(val);
    } else {
      setGlobalSearch(val);
      if (!val.trim()) {
        setDebouncedQuery('');
      }
      setSearchOpen(val.trim().length > 0);
    }
  };

  const handleGlobalSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isScopedDirectory) return;
    const q = activeSearch.trim();
    if (!q) return;
    if (matchedPatients.length > 0 && matchedDoctors.length === 0) {
      setSearchOpen(false);
      router.push(`/patients?search=${encodeURIComponent(q)}`);
      return;
    }
    if (matchedDoctors.length > 0 && matchedPatients.length === 0) {
      setSearchOpen(false);
      router.push(`/doctors?search=${encodeURIComponent(q)}`);
      return;
    }
    setSearchOpen(true);
  };

  const searchPlaceholder = isDoctorsRoute
    ? 'Search doctors...'
    : isPatientsRoute
      ? 'Search patient name or condition...'
      : 'Search doctors or patients...';

  const markAllRead = () => {
    setSeenAlertIds(
      new Set(recentAlerts.map((item) => `${item.type}-${item.id}`))
    );
  };

  const isNonScrollPage =
    disableScroll ||
    pathname === '/doctors/new' ||
    pathname === '/patients/new';

  return (
    <div
      className={`${
        isNonScrollPage ? 'h-screen overflow-hidden' : 'min-h-screen'
      } bg-[#F4F5F7] text-[#0F172A]`}
    >
      <div
        className={`mx-auto flex max-w-[1600px] ${
          isNonScrollPage
            ? 'h-screen overflow-hidden'
            : 'min-h-screen md:h-screen md:overflow-hidden'
        }`}
      >
        {/* Desktop Collapsible Sidebar */}
        <aside
          className={`hidden md:flex md:h-full md:overflow-y-auto no-scrollbar flex-col justify-between border-r border-[#E5E7EB] bg-[#F8F9FA] transition-all duration-200 shrink-0 ${
            collapsed ? 'w-[84px]' : 'w-[256px]'
          }`}
        >
          <div className="flex flex-col gap-6 p-4">
            {/* Brand + Collapse Toggle */}
            <div className="flex items-center justify-between gap-2 px-1">
              <Link
                href="/dashboard"
                className="flex items-center gap-2.5 min-w-0"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1E2022] text-white">
                  <Activity className="h-4 w-4" />
                </div>
                {!collapsed && (
                  <span className="font-display text-base font-bold tracking-tight text-[#0F172A] whitespace-nowrap">
                    MedTrack
                  </span>
                )}
              </Link>
              <button
                type="button"
                onClick={() => setCollapsed((c) => !c)}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-200/70 hover:text-[#0F172A] cursor-pointer"
              >
                {collapsed ? (
                  <ChevronRight className="h-4 w-4" />
                ) : (
                  <ChevronLeft className="h-4 w-4" />
                )}
              </button>
            </div>

            {/* Navigation */}
            <nav aria-label="Primary Navigation" className="space-y-1.5">
              {PRIMARY_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive =
                  activeNavPathname === item.href ||
                  (item.href !== '/dashboard' &&
                    activeNavPathname.startsWith(item.href));

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={(e) => handleSidebarNavClick(e, item.href)}
                    title={collapsed ? item.label : undefined}
                    className={`flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium transition-all duration-200 active:scale-[0.98] whitespace-nowrap ${
                      isActive
                        ? 'bg-[#1E2022] text-white shadow-sm'
                        : 'text-[#64748B] hover:bg-white hover:text-[#0F172A]'
                    } ${collapsed ? 'justify-center px-0' : ''}`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {!collapsed && <span>{item.label}</span>}
                  </Link>
                );
              })}

              <div className={collapsed ? 'px-2 py-2' : 'px-3 py-2'}>
                <Separator />
              </div>

              {SECONDARY_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive =
                  activeNavPathname === item.href ||
                  activeNavPathname.startsWith(`${item.href}/`);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={(e) => handleSidebarNavClick(e, item.href)}
                    title={collapsed ? item.label : undefined}
                    className={`flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium transition-all duration-200 active:scale-[0.98] whitespace-nowrap ${
                      isActive
                        ? 'bg-[#1E2022] text-white shadow-sm'
                        : 'text-[#64748B] hover:bg-white hover:text-[#0F172A]'
                    } ${collapsed ? 'justify-center px-0' : ''}`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {!collapsed && <span>{item.label}</span>}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Bottom Quick-Action Card */}
          <div className="p-4">
            {!collapsed ? (
              <div className="rounded-2xl bg-topographic-dark p-4 text-white">
                <p className="font-display text-sm font-semibold">
                  Quick Intake
                </p>
                <p className="mt-1 text-xs text-slate-300">
                  Register a specialist or admit a new patient record.
                </p>
                <div className="mt-3.5 flex flex-col gap-2">
                  <Button
                    size="sm"
                    onClick={() => navigateToCreate('/doctors/new')}
                    className="w-full justify-start bg-[#1D56DB] hover:bg-[#1949BC]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Doctor
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => navigateToCreate('/patients/new')}
                    className="w-full justify-start bg-white/10 text-white hover:bg-white/20"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    Add Patient
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                size="icon"
                onClick={() => setQuickAddMenuOpen(true)}
                aria-label="Quick add record"
                className="mx-auto flex bg-[#1D56DB] text-white"
              >
                <Plus className="h-4 w-4" />
              </Button>
            )}
          </div>
        </aside>

        {/* Main Workspace Container */}
        <div
          className={`relative flex min-w-0 flex-1 flex-col bg-white md:h-[calc(100vh-1rem)] md:rounded-l-[28px] md:my-2 md:mr-2 md:border md:border-[#E5E7EB] md:shadow-[0_8px_24px_rgba(15,23,42,0.04)] no-scrollbar ${
            isNonScrollPage || transitionSnapshot.active
              ? 'h-full overflow-hidden'
              : 'md:overflow-y-auto'
          }`}
        >
          {/* Right-Frame Workspace Transition Overlay (Left Sidebar stays untouched) */}
          <div
            role="status"
            aria-live="polite"
            aria-label="Loading workspace"
            aria-hidden={!transitionSnapshot.active}
            className={`absolute inset-0 z-40 flex items-center justify-center bg-white md:rounded-l-[28px] transition-[opacity,visibility] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              transitionSnapshot.active
                ? 'visible opacity-100'
                : 'invisible pointer-events-none opacity-0'
            }`}
          >
            <div
              className={`flex items-center justify-center select-none transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                transitionSnapshot.active ? 'scale-100' : 'scale-95'
              }`}
            >
              <MedTrackAnimatedLogo
                className="h-16 w-16 rounded-2xl bg-[#1E2022] opacity-50 shadow-[0_14px_34px_rgba(15,23,42,0.14)]"
                iconClassName="h-8 w-8"
                strokeWidth={2.2}
              />
            </div>
          </div>
          {/* Top Navigation Bar */}
          <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[#E5E7EB] bg-white/95 px-4 py-3.5 backdrop-blur-md md:px-7">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                aria-label="Open navigation menu"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F8F9FA] text-[#0F172A] md:hidden cursor-pointer shrink-0"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="min-w-0">
                {breadcrumbs.length > 0 && (
                  <nav
                    aria-label="Breadcrumb"
                    className="hidden sm:flex items-center gap-1.5 text-xs text-[#64748B]"
                  >
                    {breadcrumbs.map((crumb, idx) => (
                      <React.Fragment key={crumb.label}>
                        {idx > 0 && <span aria-hidden="true">/</span>}
                        {crumb.href ? (
                          <Link
                            href={crumb.href}
                            className="hover:text-[#0F172A] transition-colors truncate"
                          >
                            {crumb.label}
                          </Link>
                        ) : (
                          <span className="font-medium text-[#0F172A] truncate">
                            {crumb.label}
                          </span>
                        )}
                      </React.Fragment>
                    ))}
                  </nav>
                )}
                <h1 className="font-display text-lg font-bold tracking-tight text-[#0F172A] sm:text-xl truncate">
                  {title}
                </h1>
              </div>
            </div>

            {/* Right Controls: Search + Actions + Notifications + Profile */}
            <div className="flex items-center gap-2.5 shrink-0">
              <div ref={searchContainerRef} className="relative hidden sm:block">
                <form
                  onSubmit={handleGlobalSearchSubmit}
                  className={`group/search relative flex h-10 items-center overflow-hidden rounded-full shadow-xs transition-[width,background-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:w-64 hover:bg-[#1D56DB] hover:shadow-md focus-within:w-64 focus-within:bg-[#1D56DB] focus-within:shadow-md focus-within:ring-2 focus-within:ring-[#1D56DB]/40 ${
                    activeSearch.trim().length > 0 || showDashboardDropdown
                      ? 'w-64 bg-[#1D56DB] shadow-md'
                      : 'w-10 bg-[#111315]'
                  }`}
                >
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/search:scale-105 group-focus-within/search:scale-105"
                  />
                  <input
                    type="search"
                    value={activeSearch}
                    onFocus={() => {
                      if (!isScopedDirectory && activeSearch.trim().length > 0) {
                        setSearchOpen(true);
                      }
                    }}
                    onChange={(e) => handleSearchInputChange(e.target.value)}
                    placeholder={searchPlaceholder}
                    aria-label={searchPlaceholder}
                    className={`h-full w-full bg-transparent pl-10 text-xs text-white placeholder:text-white/75 focus:outline-none transition-[opacity,padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/search:pr-4 group-hover/search:opacity-100 group-hover/search:cursor-text group-focus-within/search:pr-4 group-focus-within/search:opacity-100 group-focus-within/search:cursor-text ${
                      activeSearch.trim().length > 0 || showDashboardDropdown
                        ? 'pr-4 opacity-100 cursor-text'
                        : 'pr-0 opacity-0 cursor-pointer'
                    }`}
                  />
                </form>

                {showDashboardDropdown && (
                  <div
                    role="listbox"
                    aria-label="Search results for doctors and patients"
                    className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-80 sm:w-96 overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-xl"
                  >
                    <div className="max-h-[420px] overflow-y-auto p-2 space-y-2">
                      {isSearching &&
                      matchedDoctors.length === 0 &&
                      matchedPatients.length === 0 ? (
                        <div className="px-3 py-6 text-center text-xs text-[#64748B]">
                          Searching doctors and patients...
                        </div>
                      ) : matchedDoctors.length === 0 &&
                        matchedPatients.length === 0 ? (
                        <div className="px-3 py-6 text-center text-xs text-[#64748B]">
                          No doctors or patients matched &ldquo;{activeSearch.trim()}&rdquo;.
                        </div>
                      ) : (
                        <>
                          {matchedDoctors.length > 0 && (
                            <div>
                              <div className="flex items-center justify-between px-2.5 py-1.5">
                                <span className="text-[11px] font-semibold text-[#64748B]">
                                  Doctors ({totalDoctorMatches})
                                </span>
                                <Link
                                  href={`/doctors?search=${encodeURIComponent(activeSearch.trim())}`}
                                  onClick={() => setSearchOpen(false)}
                                  className="text-[11px] font-medium text-[#1D56DB] hover:underline"
                                >
                                  View all
                                </Link>
                              </div>
                              <div className="space-y-0.5">
                                {matchedDoctors.map((doc) => (
                                  <Link
                                    key={doc.id}
                                    href={`/doctors/${doc.id}`}
                                    prefetch={false}
                                    onClick={() => setSearchOpen(false)}
                                    className="flex items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 transition-colors hover:bg-[#F4F5F7]"
                                  >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <ImageWithFallback
                                        src={doc.avatarUrl}
                                        alt={doc.name}
                                        fallbackText={doc.name}
                                        className="h-9 w-9 shrink-0 rounded-lg object-top"
                                      />
                                      <div className="min-w-0">
                                        <p className="truncate text-xs font-semibold text-[#0F172A]">
                                          {doc.name}
                                        </p>
                                        <p className="truncate text-[11px] text-[#64748B]">
                                          {doc.specialization} · {doc.hospital}
                                        </p>
                                      </div>
                                    </div>
                                    <span className="shrink-0 whitespace-nowrap text-[11px] font-medium text-[#1D56DB]">
                                      {doc.status}
                                    </span>
                                  </Link>
                                ))}
                              </div>
                            </div>
                          )}

                          {matchedPatients.length > 0 && (
                            <div
                              className={
                                matchedDoctors.length > 0
                                  ? 'border-t border-[#E5E7EB] pt-2'
                                  : undefined
                              }
                            >
                              <div className="flex items-center justify-between px-2.5 py-1.5">
                                <span className="text-[11px] font-semibold text-[#64748B]">
                                  Patients ({totalPatientMatches})
                                </span>
                                <Link
                                  href={`/patients?search=${encodeURIComponent(activeSearch.trim())}`}
                                  prefetch={false}
                                  onClick={() => setSearchOpen(false)}
                                  className="text-[11px] font-medium text-[#1D56DB] hover:underline"
                                >
                                  View all
                                </Link>
                              </div>
                              <div className="space-y-0.5">
                                {matchedPatients.map((pat) => {
                                  const initials = pat.name
                                    .split(' ')
                                    .slice(0, 2)
                                    .map((w) => w[0]?.toUpperCase() ?? '')
                                    .join('');
                                  return (
                                    <Link
                                      key={pat.id}
                                      href={`/patients?search=${encodeURIComponent(
                                        pat.name
                                      )}`}
                                      prefetch={false}
                                      onClick={() => setSearchOpen(false)}
                                      className="flex items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 transition-colors hover:bg-[#F4F5F7]"
                                    >
                                      <div className="flex items-center gap-2.5 min-w-0">
                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1E2022] text-xs font-semibold text-white">
                                          {initials || 'PT'}
                                        </div>
                                        <div className="min-w-0">
                                          <p className="truncate text-xs font-semibold text-[#0F172A]">
                                            {pat.name}
                                          </p>
                                          <p className="truncate text-[11px] text-[#64748B]">
                                            {pat.condition}
                                            {pat.assignedDoctorName
                                              ? ` · ${pat.assignedDoctorName}`
                                              : ''}
                                          </p>
                                        </div>
                                      </div>
                                      <span className="shrink-0 whitespace-nowrap text-[11px] font-medium text-[#64748B]">
                                        {pat.status}
                                      </span>
                                    </Link>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {headerActions}

              {/* Notifications Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label="Notifications"
                    className="group relative inline-flex h-10 items-center justify-center rounded-full bg-[#111315] px-3 text-xs font-semibold text-white shadow-xs transition-[background-color,padding,transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#1D56DB] hover:px-4 hover:shadow-md focus-visible:bg-[#1D56DB] focus-visible:px-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D56DB]/40 data-[state=open]:bg-[#1D56DB] data-[state=open]:px-4 data-[state=open]:shadow-md active:scale-[0.98] cursor-pointer"
                  >
                    <Bell className="h-4 w-4 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105" />
                    <span className="grid grid-cols-[0fr] opacity-0 transition-[grid-template-columns,opacity,margin] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:ml-2 group-hover:grid-cols-[1fr] group-hover:opacity-100 group-focus-visible:ml-2 group-focus-visible:grid-cols-[1fr] group-focus-visible:opacity-100 group-data-[state=open]:ml-2 group-data-[state=open]:grid-cols-[1fr] group-data-[state=open]:opacity-100">
                      <span className="overflow-hidden whitespace-nowrap">
                        Alerts
                      </span>
                    </span>
                    {unreadCount > 0 && (
                      <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#1D56DB] px-1 text-[10px] font-bold text-white ring-2 ring-white tabular-nums">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80 p-2">
                  <div className="flex items-center justify-between px-2 py-1.5">
                    <DropdownMenuLabel className="p-0 text-xs font-semibold text-[#0F172A]">
                      Clinical Alerts
                    </DropdownMenuLabel>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="text-[11px] font-medium text-[#1D56DB] hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <DropdownMenuSeparator />
                  {recentAlerts.length === 0 ? (
                    <div className="px-3 py-5 text-center text-xs text-[#64748B]">
                      No recent clinical activity yet.
                    </div>
                  ) : (
                    recentAlerts.map((item) => {
                      const key = `${item.type}-${item.id}`;
                      const href =
                        item.type === 'doctor'
                          ? `/doctors/${item.id}`
                          : `/patients?search=${encodeURIComponent(item.title)}`;
                      return (
                        <DropdownMenuItem
                          key={key}
                          onClick={() => {
                            setSeenAlertIds((prev) => new Set(prev).add(key));
                            router.push(href);
                          }}
                          className="flex flex-col items-start gap-0.5 py-2.5"
                        >
                          <div className="flex w-full items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#0F172A] truncate">
                              {item.title}
                            </span>
                            <span className="text-[10px] text-[#64748B] shrink-0">
                              {item.type === 'doctor' ? 'Doctor' : 'Patient'}
                            </span>
                          </div>
                          <p className="text-xs text-[#64748B] line-clamp-2">
                            {item.subtitle}
                          </p>
                        </DropdownMenuItem>
                      );
                    })
                  )}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Admin Profile Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label="Admin account menu"
                    className="group inline-flex h-10 items-center justify-center overflow-hidden rounded-full bg-[#111315] p-1 text-xs font-semibold text-white shadow-xs transition-[background-color,padding,transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#1D56DB] hover:pr-4 hover:shadow-md focus-visible:bg-[#1D56DB] focus-visible:pr-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D56DB]/40 data-[state=open]:bg-[#1D56DB] data-[state=open]:pr-4 data-[state=open]:shadow-md active:scale-[0.98] cursor-pointer"
                  >
                    <ImageWithFallback
                      src={user?.avatarUrl}
                      alt={user?.name || 'Admin'}
                      fallbackText={user?.name || 'AD'}
                      className="h-8 w-8 shrink-0 rounded-full ring-1 ring-white/25 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                    />
                    <span className="grid grid-cols-[0fr] opacity-0 transition-[grid-template-columns,opacity,margin] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:ml-2.5 group-hover:grid-cols-[1fr] group-hover:opacity-100 group-focus-visible:ml-2.5 group-focus-visible:grid-cols-[1fr] group-focus-visible:opacity-100 group-data-[state=open]:ml-2.5 group-data-[state=open]:grid-cols-[1fr] group-data-[state=open]:opacity-100">
                      <span className="overflow-hidden whitespace-nowrap max-w-[140px] truncate">
                        {user?.name || 'Administrator'}
                      </span>
                    </span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <p className="text-xs font-semibold text-[#0F172A]">
                      {user?.name || 'Administrator'}
                    </p>
                    {user?.email && (
                      <p className="text-[11px] font-normal text-[#64748B]">
                        {user.email}
                      </p>
                    )}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => router.push('/dashboard')}>
                    <LayoutDashboard className="h-4 w-4 text-[#64748B]" />
                    Dashboard Overview
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push('/doctors')}>
                    <Stethoscope className="h-4 w-4 text-[#64748B]" />
                    Manage Doctors
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push('/patients')}>
                    <Users className="h-4 w-4 text-[#64748B]" />
                    Manage Patients
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={logout}
                    className="text-red-600 focus:text-red-700"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          {/* Main Content Area */}
          <main
            className={
              isNonScrollPage
                ? 'flex flex-1 min-h-0 flex-col overflow-hidden no-scrollbar px-4 py-3 md:px-6 md:py-4'
                : 'flex-1 px-4 py-5 pb-24 md:px-7 md:py-6 md:pb-8 space-y-5 no-scrollbar'
            }
          >
            {children}
          </main>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-slate-950/45 backdrop-blur-xs"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 flex w-72 flex-col justify-between bg-white p-5 shadow-2xl">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1E2022] text-white">
                    <Activity className="h-4 w-4" />
                  </div>
                  <span className="font-display text-base font-bold text-[#0F172A]">
                    MedTrack
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-[#E5E7EB] bg-[#F8F9FA] p-3">
                <ImageWithFallback
                  src={user?.avatarUrl}
                  alt={user?.name || 'Admin'}
                  fallbackText={user?.name || 'AD'}
                  className="h-11 w-11 rounded-full shrink-0"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#0F172A]">
                    {user?.name || 'Administrator'}
                  </p>
                  <p className="truncate text-xs text-[#64748B]">
                    {user?.role || 'Admin'}
                  </p>
                </div>
              </div>

              <nav className="space-y-1.5">
                {PRIMARY_NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    pathname === item.href ||
                    (item.href !== '/dashboard' &&
                      pathname.startsWith(item.href));

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileDrawerOpen(false)}
                      className={`flex items-center gap-3 rounded-full px-4 py-3 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-[#1E2022] text-white'
                          : 'text-[#64748B] hover:bg-[#F4F5F7] hover:text-[#0F172A]'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}

                <div className="px-3 py-2">
                  <Separator />
                </div>

                {SECONDARY_NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    pathname === item.href || pathname.startsWith(`${item.href}/`);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileDrawerOpen(false)}
                      className={`flex items-center gap-3 rounded-full px-4 py-3 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-[#1E2022] text-white'
                          : 'text-[#64748B] hover:bg-[#F4F5F7] hover:text-[#0F172A]'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            <Button
              variant="outline"
              onClick={() => {
                setMobileDrawerOpen(false);
                logout();
              }}
              className="w-full justify-center text-red-600 border-red-200 hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </div>
      )}

      {/* Mobile Floating Bottom Navigation Bar (Bubble cutout around center plus button) */}
      <nav
        ref={mobileNavRef}
        aria-label="Mobile quick navigation"
        className="fixed bottom-3 left-4 right-4 z-40 grid h-14 grid-cols-[minmax(0,1fr)_minmax(0,1fr)_70px_minmax(0,1fr)_minmax(0,1fr)] items-center px-2 md:hidden"
      >
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${Math.max(mobileNavWidth, 220)} 56`}
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible drop-shadow-[0_10px_24px_rgba(15,23,42,0.12)]"
        >
          <defs>
            <clipPath id="mobile-bubble-nav-clip">
              <path d={mobileBubblePath} />
            </clipPath>
          </defs>
          <path
            d={mobileBubblePath}
            clipPath="url(#mobile-bubble-nav-clip)"
            fill="rgba(255, 255, 255, 0.96)"
            stroke="#E5E7EB"
            strokeWidth={2}
            strokeLinejoin="round"
          />
        </svg>

        <Link
          href="/dashboard"
          aria-label="Home"
          className={`relative z-10 flex h-10 w-10 justify-self-center items-center justify-center rounded-full transition-all duration-150 active:scale-95 active:bg-slate-900/[0.08] active:text-[#0F172A] active:shadow-[0_3px_10px_rgba(15,23,42,0.14)] active:[&>svg]:stroke-[2.5] ${
            pathname === '/dashboard'
              ? 'bg-slate-900/[0.06] text-[#0F172A] shadow-[0_3px_10px_rgba(15,23,42,0.12)]'
              : 'text-[#64748B] hover:bg-slate-900/[0.04] hover:text-[#0F172A]'
          }`}
        >
          <LayoutDashboard
            className="h-[22px] w-[22px]"
            strokeWidth={pathname === '/dashboard' ? 2.5 : 1.85}
          />
        </Link>

        <Link
          href="/doctors"
          aria-label="Doctors"
          className={`relative z-10 flex h-10 w-10 justify-self-center items-center justify-center rounded-full transition-all duration-150 active:scale-95 active:bg-slate-900/[0.08] active:text-[#0F172A] active:shadow-[0_3px_10px_rgba(15,23,42,0.14)] active:[&>svg]:stroke-[2.5] ${
            pathname.startsWith('/doctors')
              ? 'bg-slate-900/[0.06] text-[#0F172A] shadow-[0_3px_10px_rgba(15,23,42,0.12)]'
              : 'text-[#64748B] hover:bg-slate-900/[0.04] hover:text-[#0F172A]'
          }`}
        >
          <Stethoscope
            className="h-[22px] w-[22px]"
            strokeWidth={pathname.startsWith('/doctors') ? 2.5 : 1.85}
          />
        </Link>

        <button
          type="button"
          onClick={() => setQuickAddMenuOpen(true)}
          aria-label="Quick add doctor or patient"
          className={`relative z-10 -mt-4 flex h-12 w-12 self-start justify-self-center items-center justify-center rounded-full bg-[#1E2022] text-white transition-all duration-150 active:scale-95 active:shadow-[0_6px_16px_rgba(15,23,42,0.28)] active:[&>svg]:stroke-[2.6] cursor-pointer ${
            quickAddMenuOpen
              ? 'shadow-[0_6px_16px_rgba(15,23,42,0.28)] ring-4 ring-slate-900/10'
              : 'shadow-[0_4px_10px_rgba(15,23,42,0.18)]'
          }`}
        >
          <Plus
            className="h-6 w-6"
            strokeWidth={quickAddMenuOpen ? 2.6 : 2.1}
          />
        </button>

        <Link
          href="/patients"
          aria-label="Patients"
          className={`relative z-10 flex h-10 w-10 justify-self-center items-center justify-center rounded-full transition-all duration-150 active:scale-95 active:bg-slate-900/[0.08] active:text-[#0F172A] active:shadow-[0_3px_10px_rgba(15,23,42,0.14)] active:[&>svg]:stroke-[2.5] ${
            pathname.startsWith('/patients')
              ? 'bg-slate-900/[0.06] text-[#0F172A] shadow-[0_3px_10px_rgba(15,23,42,0.12)]'
              : 'text-[#64748B] hover:bg-slate-900/[0.04] hover:text-[#0F172A]'
          }`}
        >
          <Users
            className="h-[22px] w-[22px]"
            strokeWidth={pathname.startsWith('/patients') ? 2.5 : 1.85}
          />
        </Link>

        <button
          type="button"
          onClick={logout}
          aria-label="Sign Out"
          className="relative z-10 flex h-10 w-10 justify-self-center items-center justify-center rounded-full text-[#64748B] transition-all duration-150 hover:bg-slate-900/[0.04] hover:text-[#0F172A] active:scale-95 active:bg-slate-900/[0.08] active:text-[#0F172A] active:shadow-[0_3px_10px_rgba(15,23,42,0.14)] active:[&>svg]:stroke-[2.5] cursor-pointer"
        >
          <LogOut className="h-[22px] w-[22px]" strokeWidth={1.85} />
        </button>
      </nav>

      {/* Quick-Add Choice Dialog */}
      <Dialog open={quickAddMenuOpen} onOpenChange={setQuickAddMenuOpen}>
        <DialogContent className="sm:max-w-[380px]">
          <DialogHeader>
            <DialogTitle>Quick Clinical Entry</DialogTitle>
            <DialogDescription>
              Choose the record type you would like to add.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-3 pt-2">
            <Button
              variant="dark"
              onClick={() => navigateToCreate('/doctors/new')}
              className="justify-start h-12"
            >
              <Stethoscope className="h-4 w-4" />
              Add New Doctor
            </Button>
            <Button
              onClick={() => navigateToCreate('/patients/new')}
              className="justify-start h-12"
            >
              <UserPlus className="h-4 w-4" />
              Register New Patient
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
