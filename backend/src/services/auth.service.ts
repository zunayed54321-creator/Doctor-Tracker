import bcrypt from 'bcryptjs';
import jwt, { JwtPayload, SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import { hashToken } from '../middleware/auth.middleware';
import { Admin, IAdmin } from '../models/admin.model';
import { RevokedToken } from '../models/revokedToken.model';
import { AuthenticatedAdmin } from '../types';
import { ApiError } from '../utils/apiError';

const BCRYPT_SALT_ROUNDS = 12;

function toAdminDto(admin: IAdmin): AuthenticatedAdmin {
  return {
    id: admin.id,
    name: admin.name,
    email: admin.email,
    role: admin.role,
  };
}

function signAccessToken(admin: IAdmin): string {
  const payload = {
    sub: admin.id,
    email: admin.email,
    role: admin.role,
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
}

export async function seedAdminFromEnvIfConfigured(): Promise<void> {
  if (!env.adminEmail || !env.adminPassword) {
    return;
  }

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
    console.info(`Initial admin account provisioned for ${env.adminEmail.toLowerCase()}`);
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
