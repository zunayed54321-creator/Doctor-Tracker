import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

const doctorStatusEnum = z.enum([
  'Available Now',
  'In Consultation',
  'On Rounds',
  'Off Duty',
]);

const optionalDateString = z
  .string()
  .trim()
  .refine((val) => !val || !Number.isNaN(Date.parse(val)), {
    message: 'Invalid date format. Use ISO 8601 or YYYY-MM-DD.',
  })
  .optional();

export const doctorIdParamSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid doctor ID format'),
  }),
});

export const createDoctorSchema = z.object({
  body: z.object({
    name: z
      .string({ error: 'Doctor name is required' })
      .trim()
      .min(2, 'Name must be at least 2 characters')
      .max(120, 'Name must be at most 120 characters'),
    specialization: z
      .string({ error: 'Specialization is required' })
      .trim()
      .min(2, 'Specialization must be at least 2 characters')
      .max(120, 'Specialization must be at most 120 characters'),
    hospital: z
      .string({ error: 'Hospital is required' })
      .trim()
      .min(2, 'Hospital must be at least 2 characters')
      .max(150, 'Hospital must be at most 150 characters'),
    phone: z
      .string({ error: 'Phone number is required' })
      .trim()
      .min(6, 'Phone number must be at least 6 characters')
      .max(30, 'Phone number must be at most 30 characters'),
    email: z
      .string({ error: 'Email is required' })
      .trim()
      .email('Please provide a valid email address')
      .toLowerCase(),
    hospitalAddress: z.string().trim().max(250).optional(),
    consultationHours: z.string().trim().max(120).optional(),
    licenseNumber: z.string().trim().max(60).optional(),
    verified: z.boolean().optional(),
    status: doctorStatusEnum.optional(),
    bio: z.string().trim().max(1000).optional(),
    tags: z.array(z.string().trim().max(50)).max(10).optional(),
  }),
});

export const updateDoctorSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid doctor ID format'),
  }),
  body: z
    .object({
      name: z.string().trim().min(2).max(120).optional(),
      specialization: z.string().trim().min(2).max(120).optional(),
      hospital: z.string().trim().min(2).max(150).optional(),
      phone: z.string().trim().min(6).max(30).optional(),
      email: z.string().trim().email('Invalid email format').toLowerCase().optional(),
      hospitalAddress: z.string().trim().max(250).optional(),
      consultationHours: z.string().trim().max(120).optional(),
      licenseNumber: z.string().trim().max(60).optional(),
      verified: z.boolean().optional(),
      status: doctorStatusEnum.optional(),
      bio: z.string().trim().max(1000).optional(),
      tags: z.array(z.string().trim().max(50)).max(10).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided for update',
    }),
});

export const doctorQuerySchema = z.object({
  query: z.object({
    search: z.string().trim().max(120).optional(),
    specialization: z.string().trim().max(120).optional(),
    hospital: z.string().trim().max(150).optional(),
    dateFrom: optionalDateString,
    dateTo: optionalDateString,
    startDate: optionalDateString,
    endDate: optionalDateString,
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
  }),
});
