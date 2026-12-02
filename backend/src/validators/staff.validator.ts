import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const staffRoleEnum = z.enum([
  'Hospital Manager',
  'Medical Coordinator',
  'Registration Officer',
]);

export const staffStatusEnum = z.enum(['Active', 'Suspended']);

export const staffIdParamSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid staff member ID format'),
  }),
});

export const createStaffSchema = z.object({
  body: z.object({
    name: z
      .string({ error: 'Staff name is required' })
      .trim()
      .min(2, 'Name must be at least 2 characters')
      .max(100, 'Name must be at most 100 characters'),
    email: z
      .string({ error: 'Email is required' })
      .trim()
      .email('Please provide a valid email address')
      .toLowerCase(),
    role: staffRoleEnum,
    password: z
      .string({ error: 'Password is required' })
      .min(8, 'Password must be at least 8 characters')
      .max(128, 'Password must be at most 128 characters'),
  }),
});

export const updateStaffSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid staff member ID format'),
  }),
  body: z
    .object({
      role: staffRoleEnum.optional(),
      status: staffStatusEnum.optional(),
    })
    .refine((data) => data.role !== undefined || data.status !== undefined, {
      message: 'Provide a role or status update',
    }),
});
