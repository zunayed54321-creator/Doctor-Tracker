import bcrypt from 'bcryptjs';
import jwt, { JwtPayload, SignOptions } from 'jsonwebtoken';
import mongoose from 'mongoose';
import { env } from '../config/env';
import { hashToken } from '../middleware/auth.middleware';
import { Admin, IAdmin } from '../models/admin.model';
import { RevokedToken } from '../models/revokedToken.model';
import { AuthenticatedAdmin } from '../types';
import { ApiError } from '../utils/apiError';

export const BCRYPT_SALT_ROUNDS = 12;
const INITIAL_ADMIN_LOCK_ID = 'initial_admin_setup';
const INITIAL_ADMIN_LOCK_COLLECTION = 'setup_locks';
const STALE_LOCK_MS = 30_000;

interface SetupLockDoc {
  _id: string;
  createdAt: Date;
}

function isMongoDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: unknown }).code === 11000
  );
}

async function acquireInitialAdminSetupLock(): Promise<boolean> {
  const lockCollection = mongoose.connection.collection<SetupLockDoc>(
    INITIAL_ADMIN_LOCK_COLLECTION
  );

  // Clean up an orphaned lock left by a crashed process before claiming it.
  await lockCollection.deleteOne({
    _id: INITIAL_ADMIN_LOCK_ID,
    createdAt: { $lt: new Date(Date.now() - STALE_LOCK_MS) },
  });

  try {
    await lockCollection.insertOne({
      _id: INITIAL_ADMIN_LOCK_ID,
      createdAt: new Date(),
    });
    return true;
  } catch (error) {
    if (isMongoDuplicateKeyError(error)) {
      return false;
    }
    throw error;
  }
}

async function releaseInitialAdminSetupLock(): Promise<void> {
  try {
    const lockCollection = mongoose.connection.collection<SetupLockDoc>(
      INITIAL_ADMIN_LOCK_COLLECTION
    );
    await lockCollection.deleteOne({ _id: INITIAL_ADMIN_LOCK_ID });
  } catch {
    // Ignore cleanup errors so original errors are preserved.
  }
}

function toAdminDto(admin: IAdmin): AuthenticatedAdmin {
  return {
    id: admin.id,
    name: admin.name,
    email: admin.email,
    role: admin.role,
    status: admin.status ?? 'Active',
  };
}

function signAccessToken(admin: IAdmin): string {
  const payload = {
    sub: admin.id,
    email: admin.email,
    role: admin.role,
    iatMs: Date.now(),
  };

  const options: SignOptions = {
    algorithm: 'HS256',
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
  };

  return jwt.sign(payload, env.jwtSecret, options);
}

export async function setupInitialAdmin(input: {
  name: string;
  email: string;
  password: string;
}): Promise<{ token: string; user: AuthenticatedAdmin }> {
  const lockAcquired = await acquireInitialAdminSetupLock();
  if (!lockAcquired) {
    throw ApiError.conflict(
      'Initial admin setup has already been completed or is currently in progress. Please sign in.'
    );
  }

  try {
    const existingCount = await Admin.countDocuments();
    if (existingCount > 0) {
      throw ApiError.conflict(
        'Initial admin setup has already been completed. Please sign in.'
      );
    }

    const passwordHash = await bcrypt.hash(input.password, BCRYPT_SALT_ROUNDS);
    const admin = await Admin.create({
      name: input.name,
      email: input.email.toLowerCase(),
      passwordHash,
      role: 'admin',
    });

    const token = signAccessToken(admin);
    return {
      token,
      user: toAdminDto(admin),
    };
  } finally {
    await releaseInitialAdminSetupLock();
  }
}

export async function seedAdminFromEnvIfConfigured(): Promise<void> {
  if (!env.adminEmail || !env.adminPassword) {
    return;
  }

  const lockAcquired = await acquireInitialAdminSetupLock();
  if (!lockAcquired) {
    return;
  }

  try {
    const existingCount = await Admin.countDocuments();
    if (existingCount > 0) {
      return;
    }

    const passwordHash = await bcrypt.hash(env.adminPassword, BCRYPT_SALT_ROUNDS);
    await Admin.create({
      name: env.adminName || 'System Admin',
      email: env.adminEmail.toLowerCase(),
      passwordHash,
      role: 'admin',
    });

    if (env.nodeEnv !== 'test') {
      console.info(
        `Initial admin account provisioned for ${env.adminEmail.toLowerCase()}`
      );
    }
  } finally {
    await releaseInitialAdminSetupLock();
  }
}

export async function loginAdmin(input: {
  email: string;
  password: string;
}): Promise<{ token: string; user: AuthenticatedAdmin }> {
  const admin = await Admin.findOne({ email: input.email.toLowerCase() }).select(
    '+passwordHash'
  );

  if (!admin) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  if (admin.status === 'Suspended') {
    throw ApiError.forbidden(
      'Your account access has been suspended. Please contact a Hospital Manager.'
    );
  }

  const isPasswordValid = await bcrypt.compare(input.password, admin.passwordHash);
  if (!isPasswordValid) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const token = signAccessToken(admin);
  return {
    token,
    user: toAdminDto(admin),
  };
}

export async function logoutAdmin(token: string): Promise<void> {
  const decoded = jwt.decode(token) as JwtPayload | null;
  const expiresAt =
    decoded?.exp && typeof decoded.exp === 'number'
      ? new Date(decoded.exp * 1000)
      : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  const tokenHash = hashToken(token);

  await RevokedToken.updateOne(
    { tokenHash },
    { $setOnInsert: { tokenHash, expiresAt } },
    { upsert: true }
  );
}

export async function getAdminProfile(adminId: string): Promise<AuthenticatedAdmin> {
  const admin = await Admin.findById(adminId);
  if (!admin) {
    throw ApiError.notFound('Admin account not found');
  }
  return toAdminDto(admin);
}

export async function updateOwnPassword(
  adminId: string,
  input: { currentPassword: string; newPassword: string }
): Promise<{ token: string; user: AuthenticatedAdmin }> {
  const admin = await Admin.findById(adminId).select('+passwordHash');
  if (!admin) {
    throw ApiError.notFound('Account not found');
  }

  const isCurrentValid = await bcrypt.compare(
    input.currentPassword,
    admin.passwordHash
  );
  if (!isCurrentValid) {
    throw ApiError.unauthorized('Current password is incorrect');
  }

  admin.passwordHash = await bcrypt.hash(input.newPassword, BCRYPT_SALT_ROUNDS);
  admin.passwordChangedAt = new Date();
  await admin.save();

  const token = signAccessToken(admin);
  return {
    token,
    user: toAdminDto(admin),
  };
}
