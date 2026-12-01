import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

const patientStatusEnum = z.enum([
  'Stable',
  'Under Observation',
  'Recovering',
  'Critical',
  'Discharged',
]);

const optionalDateString = z
  .string()
  .trim()
  .refine((val) => !val || !Number.isNaN(Date.parse(val)), {
    message: 'Invalid date format. Use ISO 8601 or YYYY-MM-DD.',
  })
  .optional();

export const patientIdParamSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid patient ID format'),
  }),
});

export const createPatientSchema = z.object({
  body: z
    .object({
      name: z
        .string({ error: 'Patient name is required' })
        .trim()
        .min(2, 'Name must be at least 2 characters')
        .max(120, 'Name must be at most 120 characters'),
      doctorId: z
        .string()
        .trim()
        .regex(objectIdRegex, 'Invalid doctorId format')
        .optional(),
      assignedDoctorId: z
        .string()
        .trim()
        .regex(objectIdRegex, 'Invalid assignedDoctorId format')
        .optional(),
      condition: z
        .string({ error: 'Condition is required' })
        .trim()
        .min(2, 'Condition must be at least 2 characters')
        .max(150, 'Condition must be at most 150 characters'),
      contact: z
        .string()
        .trim()
        .min(4, 'Contact must be at least 4 characters')
        .max(120, 'Contact must be at most 120 characters')
        .optional(),
      phone: z.string().trim().min(4).max(30).optional(),
      email: z.string().trim().email('Invalid email format').toLowerCase().optional(),
      status: patientStatusEnum.optional(),
      age: z.coerce.number().int().min(0).max(130).optional(),
      gender: z.enum(['Male', 'Female', 'Other']).optional(),
      visitDate: z.string().trim().max(40).optional(),
      notes: z.string().trim().max(1000).optional(),
    })
    .superRefine((data, ctx) => {
      if (!data.doctorId && !data.assignedDoctorId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['doctorId'],
          message: 'doctorId is required',
        });
      }
      if (!data.contact && !data.phone && !data.email) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['contact'],
          message: 'contact is required',
        });
      }
    }),
});

export const updatePatientSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid patient ID format'),
  }),
  body: z
    .object({
      name: z.string().trim().min(2).max(120).optional(),
      doctorId: z
        .union([
          z.string().trim().regex(objectIdRegex, 'Invalid doctorId format'),
          z.null(),
        ])
        .optional(),
      assignedDoctorId: z
        .union([
          z.string().trim().regex(objectIdRegex, 'Invalid assignedDoctorId format'),
          z.null(),
        ])
        .optional(),
      condition: z.string().trim().min(2).max(150).optional(),
      contact: z.string().trim().min(4).max(120).optional(),
      phone: z.string().trim().min(4).max(30).optional(),
      email: z.string().trim().email('Invalid email format').toLowerCase().optional(),
      status: patientStatusEnum.optional(),
      age: z.coerce.number().int().min(0).max(130).optional(),
      gender: z.enum(['Male', 'Female', 'Other']).optional(),
      visitDate: z.string().trim().max(40).optional(),
      notes: z.string().trim().max(1000).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided for update',
    }),
});

export const patientQuerySchema = z.object({
  query: z.object({
    search: z.string().trim().max(120).optional(),
    doctorId: z
      .string()
      .trim()
      .regex(objectIdRegex, 'Invalid doctorId filter format')
      .optional(),
    condition: z.string().trim().max(150).optional(),
    status: patientStatusEnum.optional(),
    dateFrom: optionalDateString,
    dateTo: optionalDateString,
    startDate: optionalDateString,
    endDate: optionalDateString,
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
  }),
});
