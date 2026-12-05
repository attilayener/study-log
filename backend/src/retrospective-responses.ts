import { z } from 'zod/v4';

import { retrospectiveKinds } from './retrospectives.js';

// What the retrospective routes send (the operation table in openapi.ts describes them, and the API tests check them).
const date = z.iso.date();

const retrospectiveSchema = z.object({
  id: z.int(),
  kind: z.enum(retrospectiveKinds),
  from: date,
  to: date,
  body: z.string(),
  updatedAt: z.string().describe('YYYY-MM-DD HH:MM, Asia/Seoul'),
});

export const retrospectiveResponse = z.object({ retrospective: retrospectiveSchema });
export const retrospectiveListResponse = z.object({ retrospectives: z.array(retrospectiveSchema) });

export const retrospectivePeriodResponse = z.object({
  kind: z.enum(retrospectiveKinds),
  from: date,
  to: date,
  retrospective: retrospectiveSchema
    .nullable()
    .describe('null when none is written for the period'),
  summary: z.object({
    totalMinutes: z.int(),
    studyDays: z.int(),
    logs: z.int(),
    goalsAchieved: z.int(),
    goalsChecked: z.int(),
  }),
});

export const retrospectiveDraftResponse = z.object({
  draft: z.string().describe('Markdown text; nothing is saved'),
  model: z.string(),
});
