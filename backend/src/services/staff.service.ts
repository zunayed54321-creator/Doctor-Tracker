import bcrypt from 'bcryptjs';
import { Admin, IAdmin } from '../models/admin.model';
import { BCRYPT_SALT_ROUNDS } from './auth.service';
import type { StaffRole, StaffStatus, UserRole } from '../types';
import { ApiError } from '../utils/apiError';

export interface StaffMemberDto {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: StaffStatus;
  createdAt: string;
  updatedAt: string;
}

function toStaffDto(doc: IAdmin): StaffMemberDto {
  return {
    id: doc.id,
    name: doc.name,
    email: doc.email,
    role: doc.role,
    status: doc.status ?? 'Active',
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: unknown }).code === 11000
  );
}

function isFullAccessManager(role: UserRole, status: StaffStatus): boolean {
  return (
    (role === 'admin' || role === 'Hospital Manager') && status !== 'Suspended'
  );
}

export async function listStaffMembers(): Promise<StaffMemberDto[]> {
  const members = await Admin.find({}).sort({ createdAt: -1 });
  return members.map(toStaffDto);
}

export async function grantStaffAccess(input: {
  name: string;
  email: string;
  role: StaffRole;
  password: string;
}): Promise<StaffMemberDto> {
  const normalizedEmail = input.email.trim().toLowerCase();
  const existing = await Admin.findOne({ email: normalizedEmail });
  if (existing) {
    throw ApiError.conflict('An account with this email already exists.');
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_SALT_ROUNDS);

  try {
    const created = await Admin.create({
      name: input.name.trim(),
      email: normalizedEmail,
      role: input.role,
      status: 'Active',
      passwordHash,
    });
    return toStaffDto(created);
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw ApiError.conflict('An account with this email already exists.');
    }
    throw error;
  }
}

export async function updateStaffAccess(
  staffId: string,
  actorId: string,
  updates: { role?: StaffRole; status?: StaffStatus }
): Promise<StaffMemberDto> {
  if (staffId === actorId) {
    throw ApiError.badRequest(
      'You cannot modify your own role or account status from Access Control.'
    );
  }

  const target = await Admin.findById(staffId);
  if (!target) {
    throw ApiError.notFound('Staff member not found.');
  }

  const nextRole: UserRole = updates.role ?? target.role;
  const nextStatus: StaffStatus = updates.status ?? target.status ?? 'Active';

  if (
    isFullAccessManager(target.role, target.status ?? 'Active') &&
    !isFullAccessManager(nextRole, nextStatus)
  ) {
    const remainingManagers = await Admin.countDocuments({
      _id: { $ne: target._id },
      role: { $in: ['admin', 'Hospital Manager'] },
      status: { $ne: 'Suspended' },
    });
    if (remainingManagers === 0) {
      throw ApiError.badRequest(
        'At least one active Hospital Manager or Administrator must remain.'
      );
    }
  }

  if (updates.role !== undefined) {
    target.role = updates.role;
  }
  if (updates.status !== undefined) {
    target.status = updates.status;
  }

  await target.save();
  return toStaffDto(target);
}

export async function revokeStaffAccess(
  staffId: string,
  actorId: string
): Promise<{ id: string }> {
  if (staffId === actorId) {
    throw ApiError.badRequest('You cannot revoke your own active session account.');
  }

  const target = await Admin.findById(staffId);
  if (!target) {
    throw ApiError.notFound('Staff member not found.');
  }

  if (isFullAccessManager(target.role, target.status ?? 'Active')) {
    const remainingManagers = await Admin.countDocuments({
      _id: { $ne: target._id },
      role: { $in: ['admin', 'Hospital Manager'] },
      status: { $ne: 'Suspended' },
    });
    if (remainingManagers === 0) {
      throw ApiError.badRequest(
        'Cannot revoke the last remaining Hospital Manager or Administrator.'
      );
    }
  }

  await target.deleteOne();
  return { id: staffId };
}
