import { z } from 'zod/v4';

import { goalFields } from '../coding-goal-import.js';
import { codingSites } from '../coding-problems.js';
import { calendarDate } from '../dates.js';

export const dateQuery = z.object({
  date: calendarDate(
    z.string({ error: 'The date format is invalid' }),
    'The date must be in YYYY-MM-DD format',
  ).optional(),
});

export const oneLine = (label: string, max: number) =>
  z
    .string({ error: `The ${label} format is invalid` })
    .trim()
    .min(1, `Enter the ${label}`)
    .refine((value) => value.length <= max, `The ${label} must be at most ${max} characters`)
    .regex(/^[^\r\n]*$/, `The ${label} must be on one line`);

export const mappingInput = z.partialRecord(z.enum(goalFields), z.number().int().min(0).max(200), {
  error: 'The column mapping format is invalid',
});

export const importFields = z.object({
  sheet: oneLine('sheet name', 100),
  name: oneLine('list name', 100),
  site: z.enum(codingSites, { error: 'The site must be baekjoon, leetcode, or other' }),
  // An empty field means no date.
  targetDate: z.preprocess(
    (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
    calendarDate(
      z.string({ error: 'The target date format is invalid' }),
      'The target date must be in YYYY-MM-DD format',
    ).optional(),
  ),
  mapping: z.string({ error: 'Send the column mapping' }),
  dryRun: z.enum(['0', '1', 'true', 'false']).optional(),
});
