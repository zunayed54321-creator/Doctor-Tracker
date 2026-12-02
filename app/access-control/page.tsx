'use client';

import * as React from 'react';
import {
  Check,
  MoreHorizontal,
  Plus,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Trash2,
  UserCheck,
  UserCog,
} from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  EmptyState,
  ErrorState,
  LoadingTableSkeleton,
} from '@/components/shared/state-views';
import { GrantAccessDialog } from '@/components/access-control/grant-access-dialog';
import { RevokeAccessDialog } from '@/components/access-control/revoke-access-dialog';
import { useAuth } from '@/hooks/use-auth';
import { useStaff, useUpdateStaffAccess } from '@/hooks/use-staff';
import type { StaffMember, StaffRole, UserRole } from '@/types';

const ROLE_CARDS: Array<{
  role: StaffRole;
  description: string;
  icon: typeof ShieldCheck;
  iconClass: string;
}> = [
  {
    role: 'Hospital Manager',
    description:
      'Full administrative access across Doctors, Patients, and Staff Roles',
    icon: ShieldCheck,
    iconClass: 'bg-[#1E2022] text-white',
  },
  {
    role: 'Medical Coordinator',
    description:
      'Manage Doctor profiles, specializations, and schedules; view-only Patients',
    icon: Stethoscope,
    iconClass: 'bg-blue-50 text-[#1D56DB]',
  },
  {
    role: 'Registration Officer',
    description:
      'Register and edit Patients, assign Patients to Doctors; view-only Doctors',
    icon: UserCheck,
    iconClass: 'bg-emerald-50 text-emerald-700',
  },
];

const ASSIGNABLE_ROLES: StaffRole[] = [
  'Hospital Manager',
  'Medical Coordinator',
  'Registration Officer',
];

function roleBadgeVariant(role: UserRole) {
  switch (role) {
    case 'admin':
      return 'default';
    case 'Hospital Manager':
      return 'default';
    case 'Medical Coordinator':
      return 'blue';
    case 'Registration Officer':
      return 'emerald';
    default:
      return 'secondary';
  }
}

function formatRoleLabel(role: UserRole): string {
  return role === 'admin' ? 'Hospital Manager' : role;
}

export default function AccessControlPage() {
  const { user } = useAuth();
  const { data: staff = [], isLoading, isError, error, refetch } = useStaff();
  const updateStaff = useUpdateStaffAccess();

  const [grantOpen, setGrantOpen] = React.useState(false);
  const [revokingMember, setRevokingMember] =
    React.useState<StaffMember | null>(null);

  const canManageAccess =
    user?.role === 'admin' || user?.role === 'Hospital Manager';

  const errorMessage =
    error instanceof Error
      ? error.message
      : 'Could not load staff access permissions.';

  return (
    <AppShell
      title="Access Control"
      breadcrumbs={[
        { label: 'MedTrack Admin', href: '/dashboard' },
        { label: 'Access Control' },
      ]}
    >
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F172A]">
            Access Control & Roles
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            Define clinical responsibilities and manage staff access across the
            console.
          </p>
        </div>

        {canManageAccess && (
          <Button
            type="button"
            onClick={() => setGrantOpen(true)}
            className="self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            Grant Access
          </Button>
        )}
      </div>

      {/* Minimal Role Overview (3 compact cards in a single row) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {ROLE_CARDS.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.role} className="p-5">
              <div className="flex items-start gap-3.5">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.iconClass}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 space-y-1">
                  <h3 className="font-display text-sm font-semibold text-[#0F172A]">
                    {item.role}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#64748B]">
                    {item.description}
                  </p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Staff Access Table */}
      <Card className="overflow-hidden">
        {!canManageAccess ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
              <Shield className="h-5 w-5" />
            </div>
            <h3 className="font-display text-base font-semibold text-[#0F172A]">
              Restricted Permissions
            </h3>
            <p className="mt-1 max-w-md text-sm text-[#64748B]">
              Only Hospital Managers can view and modify staff access accounts.
              Your current role is{' '}
              <span className="font-semibold text-[#0F172A]">
                {user?.role}
              </span>
              .
            </p>
          </div>
        ) : isLoading ? (
          <LoadingTableSkeleton rows={5} />
        ) : isError ? (
          <ErrorState
            title="Failed to load staff access list"
            message={errorMessage}
            onRetry={() => refetch()}
          />
        ) : staff.length === 0 ? (
          <EmptyState
            title="No staff accounts configured"
            description="Grant role-based access to clinical coordinators or registration officers."
            actionLabel="Grant Access"
            onAction={() => setGrantOpen(true)}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Staff Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Assigned Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {staff.map((member) => {
                const isSelf = member.id === user?.id;
                const displayRole = formatRoleLabel(member.role);
                const isSuspended = member.status === 'Suspended';

                return (
                  <TableRow key={member.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#0F172A]">
                          {member.name}
                        </span>
                        {isSelf && (
                          <span className="text-xs font-medium text-[#64748B]">
                            (You)
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-[#64748B]">
                      {member.email}
                    </TableCell>
                    <TableCell>
                      <Badge variant={roleBadgeVariant(member.role)}>
                        {displayRole}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={isSuspended ? 'red' : 'emerald'}>
                        {member.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Manage access for ${member.name}`}
                            disabled={isSelf || updateStaff.isPending}
                            className="h-8 w-8 rounded-full"
                          >
                            <MoreHorizontal className="h-4 w-4 text-slate-600" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-52">
                          <DropdownMenuLabel>Change Role</DropdownMenuLabel>
                          {ASSIGNABLE_ROLES.map((roleOption) => {
                            const isCurrent =
                              displayRole === roleOption ||
                              member.role === roleOption;
                            return (
                              <DropdownMenuItem
                                key={roleOption}
                                disabled={isCurrent}
                                onClick={() =>
                                  updateStaff.mutate({
                                    id: member.id,
                                    dto: { role: roleOption },
                                  })
                                }
                              >
                                <UserCog className="h-4 w-4 text-[#64748B]" />
                                <span className="flex-1 truncate">
                                  {roleOption}
                                </span>
                                {isCurrent && (
                                  <Check className="h-3.5 w-3.5 text-[#1D56DB]" />
                                )}
                              </DropdownMenuItem>
                            );
                          })}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() =>
                              updateStaff.mutate({
                                id: member.id,
                                dto: {
                                  status: isSuspended ? 'Active' : 'Suspended',
                                },
                              })
                            }
                          >
                            <ShieldAlert className="h-4 w-4 text-[#64748B]" />
                            {isSuspended
                              ? 'Activate Access'
                              : 'Suspend Access'}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => setRevokingMember(member)}
                            className="text-red-600 focus:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                            Revoke Access
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </Card>

      <GrantAccessDialog open={grantOpen} onOpenChange={setGrantOpen} />
      <RevokeAccessDialog
        open={Boolean(revokingMember)}
        onOpenChange={(open) => !open && setRevokingMember(null)}
        member={revokingMember}
      />
    </AppShell>
  );
}
