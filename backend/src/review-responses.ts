import { z } from 'zod/v4';

// What the review routes send (the operation table in openapi.ts describes them, and the API tests check them).
const date = z.iso.date();

const reviewSchema = z.object({
  id: z.int(),
  round: z.int(),
  dueDate: date,
  studyDate: date,
  memo: z.string(),
  textbookTitle: z.string().nullable(),
  contentNumber: z.string().nullable(),
  contentTitle: z.string().nullable(),
});

const exerciseReviewSchema = z.object({
  exerciseId: z.int(),
  step: z.int(),
  dueDate: date,
  number: z.string(),
  body: z.string(),
  textbookTitle: z.string(),
  contentTitle: z.string(),
});

export const reviewListResponse = z.object({
  today: date,
  reviews: z.array(reviewSchema),
  exerciseReviews: z.array(exerciseReviewSchema),
});

export const reviewCountResponse = z.object({ count: z.int() });

export const reviewCompleteResponse = z.object({
  completedOn: date,
  next: z
    .object({ round: z.int(), dueDate: date })
    .nullable()
    .describe('null after the last round'),
});

/** Snoozing and setting a due date both answer the round's new due date. */
export const reviewMovedResponse = z.object({ dueDate: date });
