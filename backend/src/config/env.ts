import crypto from 'crypto';
import dotenv from 'dotenv';
import path from 'path';
import { z } from 'zod';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  MONGODB_URI: z.string().trim().optional().default(''),
  JWT_SECRET: z.string().trim().optional().default(''),
  JWT_EXPIRES_IN: z.string().trim().default('7d'),
  CLIENT_URL: z.string().trim().default('http://localhost:3000'),
  ADMIN_NAME: z.string().trim().optional().default(''),
  ADMIN_EMAIL: z.string().trim().optional().default(''),
  ADMIN_PASSWORD: z.string().optional().default(''),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const rawEnv = parsed.data;

if (rawEnv.NODE_ENV === 'production' && !rawEnv.JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable must be set in production.');
}

if (rawEnv.NODE_ENV === 'production' && !rawEnv.MONGODB_URI) {
  throw new Error('MONGODB_URI environment variable must be set in production.');
}

// Generate an ephemeral runtime secret only for non-production environments when JWT_SECRET is not provided.
const resolvedJwtSecret =
  rawEnv.JWT_SECRET || crypto.randomBytes(32).toString('hex');

const allowedOrigins = rawEnv.CLIENT_URL.split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

export const env = {
  nodeEnv: rawEnv.NODE_ENV,
  port: rawEnv.PORT,
  mongodbUri: rawEnv.MONGODB_URI,
  jwtSecret: resolvedJwtSecret,
  jwtExpiresIn: rawEnv.JWT_EXPIRES_IN,
  allowedOrigins,
  adminName: rawEnv.ADMIN_NAME,
  adminEmail: rawEnv.ADMIN_EMAIL,
  adminPassword: rawEnv.ADMIN_PASSWORD,
} as const;
