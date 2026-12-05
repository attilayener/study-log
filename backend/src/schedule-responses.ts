import { z } from 'zod/v4';

// What the schedule routes send (the operation table in openapi.ts describes them, and the API tests check them).
const date = z.iso.date();

const scheduleSchema = z.object({
  id: z.int(),
  title: z.string(),
  startDate: date,
  endDate: date,
  weekdayMinutes: z.int(),
  restDayMinutes: z.int(),
  textbookId: z.int().nullable(),
  textbookTitle: z.string().nullable(),
  totalMinutes: z.int(),
  itemCount: z.int(),
  currentEndDate: date.describe('The end date, or the last item when delays moved it later'),
  delayDays: z.int(),
  completedCount: z.int(),
  completedMinutes: z.int(),
  progressPercent: z.int(),
});

const itemSchema = z.object({
  id: z.int(),
  date,
  targetMinutes: z.int(),
  completedOn: date.nullable(),
  contents: z.array(z.object({ id: z.int(), number: z.string(), title: z.string() })),
});

export const scheduleListResponse = z.object({ schedules: z.array(scheduleSchema) });
/** A schedule with its days: the answer of reading, creating, renaming and changing a day. */
export const scheduleDetailResponse = z.object({
  schedule: scheduleSchema,
  items: z.array(itemSchema),
});
