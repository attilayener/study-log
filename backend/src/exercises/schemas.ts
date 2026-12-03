import { z } from 'zod/v4';

import { extractionLimit } from '../extraction.js';
import { missingOrInvalid } from '../validation.js';

// The body keeps its line breaks and indentation as typed, so it is not trimmed; it only has to
// contain something other than whitespace.
export const exerciseInput = z.object(
  {
    number: z
      .string({ error: 'The problem number format is invalid' })
      .trim()
      .refine((value) => value.length <= 20, 'The problem number must be at most 20 characters')
      .default(''),
    body: z
      .string(missingOrInvalid('Enter the problem text', 'The problem text format is invalid'))
      .refine((body) => body.trim().length > 0, 'Enter the problem text')
      .refine((body) => body.length <= 20000, 'The problem text must be at most 20000 characters'),
    important: z.boolean({ error: 'The important flag format is invalid' }).default(false),
  },
  { error: 'Send the exercise as a JSON object' },
);

// The answer body follows the exercise body: line breaks kept, not trimmed.
export const answerInput = z.object(
  {
    body: z
      .string(missingOrInvalid('Enter the answer', 'The answer format is invalid'))
      .refine((body) => body.trim().length > 0, 'Enter the answer')
      .refine((body) => body.length <= 20000, 'The answer must be at most 20000 characters'),
  },
  { error: 'Send the answer as a JSON object' },
);

// Problems read from a file (#30), reviewed and saved into one chapter at once, each with its
// answer when the file showed one.
export const exerciseBulkInput = z.object(
  {
    // .max() first, as in textbook-contents.ts.
    exercises: z
      .array(
        exerciseInput.extend({
          answer: answerInput.shape.body.nullable().default(null),
        }),
        { error: 'Send the list of problems to save' },
      )
      .max(extractionLimit, `At most ${extractionLimit} problems can be saved at once`)
      .refine((value) => value.length >= 1, 'There are no problems to save'),
  },
  { error: 'Send the problems as a JSON object' },
);

// Answers read from an answers-only file (#30), each matched to an exercise of the chapter.
export const answersInput = z.object(
  {
    answers: z
      .array(
        z.object(
          {
            exerciseId: z
              .number({ error: 'Invalid exercise ID' })
              .int('Invalid exercise ID')
              .min(1, 'Invalid exercise ID')
              .max(999_999_999_999_999, 'Invalid exercise ID'),
            body: answerInput.shape.body,
          },
          { error: 'Send each answer as a JSON object' },
        ),
        { error: 'Send the list of answers to save' },
      )
      .max(extractionLimit, `At most ${extractionLimit} answers can be saved at once`)
      .refine((value) => value.length >= 1, 'There are no answers to save')
      .refine(
        (answers) => new Set(answers.map((a) => a.exerciseId)).size === answers.length,
        'Two answers are matched to the same problem',
      ),
  },
  { error: 'Send the answers as a JSON object' },
);

export const extractionKind = z.enum(['problems', 'answers'], {
  error: 'Choose whether the file holds problems or answers',
});

export const importantInput = z.object(
  {
    important: z.boolean(
      missingOrInvalid('Send the important flag', 'The important flag format is invalid'),
    ),
  },
  { error: 'Send the important flag as a JSON object' },
);

// Filters for a textbook's exercises: one chapter (with its sections) and the important mark.
export const textbookListQuery = z.object({
  contentId: z
    .string({ error: 'Invalid contents entry ID' })
    .regex(/^[1-9]\d{0,14}$/, 'Invalid contents entry ID')
    .transform(Number)
    .optional(),
  important: z
    .enum(['true', 'false'], { error: 'The important filter is invalid' })
    .transform((value) => value === 'true')
    .optional(),
});
