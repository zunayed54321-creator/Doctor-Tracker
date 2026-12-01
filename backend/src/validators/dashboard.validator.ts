import { z } from 'zod';

const optionalDateString = z
  .string()
  .trim()
  .refine((val) => !val || !Number.isNaN(Date.parse(val)), {
    message: 'Invalid date format. Use ISO 8601 or YYYY-MM-DD.',
  })
  .optional();

export const dashboardQuerySchema = z.object({
  query: z.object({
    dateFrom: optionalDateString,
    dateTo: optionalDateString,
    startDate: optionalDateString,
    endDate: optionalDateString,
    specialization: z.string().trim().max(120).optional(),
    months: z.coerce.number().int().min(1).max(24).optional(),
    limit: z.coerce.number().int().min(1).max(50).optional(),
  }),
});
