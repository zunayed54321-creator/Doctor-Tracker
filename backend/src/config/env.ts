import crypto from 'crypto';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { z } from 'zod';

const backendEnvPath = path.resolve(__dirname, '../../.env');
const cwdEnvPath = path.resolve(process.cwd(), '.env');
dotenv.config({ path: fs.existsSync(backendEnvPath) ? backendEnvPath : cwdEnvPath });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  MONGODB_URI: z.string().trim().optional().default(''),
  JWT_SECRET: z.string().trim().optional().default(''),
  JWT_EXPIRES_IN: z.string().trim().optional().default('7d'),
  CLIENT_URL: z.string().trim().optional().default('http://localhost:3000'),
  ALLOW_INITIAL_SETUP: z.string().trim().optional(),
  ADMIN_NAME: z.string().trim().optional().default(''),
  ADMIN_EMAIL: z.string().trim().optional().default(''),
  ADMIN_PASSWORD: z.string().optional().default(''),
});

export const DEFAULT_JWT_EXPIRES_IN = '7d';
export const DEFAULT_CLIENT_URL = 'http://localhost:3000';
export const MIN_PRODUCTION_JWT_SECRET_LENGTH = 32;

const DISALLOWED_JWT_SECRET_PATTERNS = [
  'your_generated_random_secret',
  'your-generated-random-secret',
  'your_jwt_secret',
  'your-jwt-secret',
  'your_secret',
  'your-secret',
  'change_me',
  'change-me',
  'changeme',
  'replace_me',
  'replace-me',
  'placeholder',
  'default_secret',
  'default-secret',
  'jwt_secret',
  'jwt-secret',
  'secret_key',
  'secret-key',
  'my_secret',
  'my-secret',
  'example',
  'test-only',
  'test_secret',
  'password',
] as const;

export function resolveJwtExpiresIn(rawValue: string | undefined): string {
  const trimmed = rawValue?.trim() ?? '';
  return trimmed || DEFAULT_JWT_EXPIRES_IN;
}

export function parseAllowedOrigins(
  rawClientUrl: string | undefined,
  nodeEnv: string
): string[] {
  const trimmed = rawClientUrl?.trim() ?? '';

  if (!trimmed) {
    if (nodeEnv === 'production') {
      throw new Error(
        'CLIENT_URL environment variable must specify at least one allowed origin in production.'
      );
    }
    return [DEFAULT_CLIENT_URL];
  }

  const origins = trimmed
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  if (origins.some((origin) => origin === '*' || origin.includes('*'))) {
    throw new Error(
      'CLIENT_URL cannot contain wildcard "*" origins when authenticated CORS credentials are enabled.'
    );
  }

  if (origins.length === 0) {
    if (nodeEnv === 'production') {
      throw new Error(
        'CLIENT_URL environment variable must specify at least one allowed origin in production.'
      );
    }
    return [DEFAULT_CLIENT_URL];
  }

  return origins;
}

export function validateProductionMongoUri(uri: string): void {
  const trimmed = uri.trim();

  if (!trimmed) {
    throw new Error('MONGODB_URI environment variable must be set in production.');
  }

  const lower = trimmed.toLowerCase();
  const isSrv = lower.startsWith('mongodb+srv://');
  const isStandard = lower.startsWith('mongodb://');

  if (!isSrv && !isStandard) {
    throw new Error(
      'MONGODB_URI must use the mongodb+srv:// or mongodb:// protocol in production.'
    );
  }

  if (/[?&](?:tls|ssl)=false(?:&|$)/i.test(lower)) {
    throw new Error('MONGODB_URI cannot disable TLS/SSL in production.');
  }

  if (isStandard && !/[?&](?:tls|ssl)=true(?:&|$)/i.test(lower)) {
    throw new Error(
      'MONGODB_URI must use mongodb+srv:// or explicitly enable TLS (tls=true) in production.'
    );
  }
}

export function validateProductionJwtSecret(secret: string): void {
  const trimmed = secret.trim();

  if (!trimmed) {
    throw new Error('JWT_SECRET environment variable must be set in production.');
  }

  if (trimmed.length < MIN_PRODUCTION_JWT_SECRET_LENGTH) {
    throw new Error(
      `JWT_SECRET must be at least ${MIN_PRODUCTION_JWT_SECRET_LENGTH} characters long in production.`
    );
  }

  const normalized = trimmed.toLowerCase();
  if (
    DISALLOWED_JWT_SECRET_PATTERNS.some((pattern) => normalized.includes(pattern))
  ) {
    throw new Error(
      'JWT_SECRET cannot use a placeholder or predictable value in production.'
    );
  }

  if (/^(.)\1+$/.test(trimmed)) {
    throw new Error(
      'JWT_SECRET must have sufficient entropy and cannot be a single repeated character in production.'
    );
  }
}

export function parseAllowInitialSetup(
  rawValue: string | undefined,
  nodeEnv: string
): boolean {
  const normalized = rawValue?.trim().toLowerCase();
  if (normalized === 'true' || normalized === '1') {
    return true;
  }
  if (normalized === 'false' || normalized === '0') {
    return false;
  }
  // Disabled by default in production; enabled in development/test unless explicitly disabled.
  return nodeEnv !== 'production';
}

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const rawEnv = parsed.data;

if (rawEnv.NODE_ENV === 'production') {
  validateProductionJwtSecret(rawEnv.JWT_SECRET);
  validateProductionMongoUri(rawEnv.MONGODB_URI);
}

// Generate an ephemeral runtime secret only for non-production environments when JWT_SECRET is not provided.
const resolvedJwtSecret =
  rawEnv.JWT_SECRET || crypto.randomBytes(32).toString('hex');

const resolvedJwtExpiresIn = resolveJwtExpiresIn(rawEnv.JWT_EXPIRES_IN);
const allowedOrigins = parseAllowedOrigins(rawEnv.CLIENT_URL, rawEnv.NODE_ENV);

const allowInitialSetup = parseAllowInitialSetup(
  rawEnv.ALLOW_INITIAL_SETUP,
  rawEnv.NODE_ENV
);

export function isInitialSetupEnabled(): boolean {
  return parseAllowInitialSetup(
    process.env.ALLOW_INITIAL_SETUP ?? rawEnv.ALLOW_INITIAL_SETUP,
    process.env.NODE_ENV ?? rawEnv.NODE_ENV
  );
}

export const env = {
  nodeEnv: rawEnv.NODE_ENV,
  port: rawEnv.PORT,
  mongodbUri: rawEnv.MONGODB_URI,
  jwtSecret: resolvedJwtSecret,
  jwtExpiresIn: resolvedJwtExpiresIn,
  allowedOrigins,
  allowInitialSetup,
  adminName: rawEnv.ADMIN_NAME,
  adminEmail: rawEnv.ADMIN_EMAIL,
  adminPassword: rawEnv.ADMIN_PASSWORD,
} as const;
