/**
 * Recursively strips MongoDB operator keys (starting with `$` or containing `.`)
 * and prototype pollution keys (`__proto__`, `constructor`, `prototype`) from plain objects.
 */
export function sanitizeValue<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item)) as unknown as T;
  }

  if (value !== null && typeof value === 'object' && !(value instanceof Date)) {
    const clean: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (
        key.startsWith('$') ||
        key.includes('.') ||
        key === '__proto__' ||
        key === 'constructor' ||
        key === 'prototype'
      ) {
        continue;
      }
      clean[key] = sanitizeValue(val);
    }
    return clean as T;
  }

  return value;
}

/**
 * Escapes special RegExp characters before constructing `$regex` MongoDB queries.
 */
export function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Builds a UTC date range filter on `createdAt` or another Date field from optional YYYY-MM-DD or ISO strings.
 */
export function buildDateRangeFilter(
  dateFrom?: string,
  dateTo?: string
): { $gte?: Date; $lte?: Date } | undefined {
  const range: { $gte?: Date; $lte?: Date } = {};

  if (dateFrom) {
    const from = new Date(dateFrom);
    if (!Number.isNaN(from.getTime())) {
      range.$gte = from;
    }
  }

  if (dateTo) {
    const to = new Date(dateTo);
    if (!Number.isNaN(to.getTime())) {
      // If a date-only string YYYY-MM-DD was provided, include the entire end day
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateTo)) {
        to.setUTCHours(23, 59, 59, 999);
      }
      range.$lte = to;
    }
  }

  return range.$gte || range.$lte ? range : undefined;
}
