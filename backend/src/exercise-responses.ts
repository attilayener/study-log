import { z } from 'zod/v4';

// What the exercise routes send (#670): exercises, answers, translations, attempts with feedback and stored files. They
// only describe the answers the routes already give; the API tests check real answers with expectResponse.

const id = z.number().int();

export const exerciseShape = z.object({
  id,
  textbookId: id,
  contentId: id,
  number: z.string(),
  body: z.string(),
  important: z.boolean(),
});
export const exerciseOne = z.object({ exercise: exerciseShape });

export const exerciseAnswerBody = z.object({
  answer: z.object({ exerciseId: id, body: z.string() }).nullable(),
});
// Saving an answer answers with the stored row.
export const exerciseAnswerSaved = z.object({
  answer: z.object({ exerciseId: id, body: z.string() }),
});

const translation = z.object({
  body: z.string(),
  answer: z.string().nullable(),
  model: z.string(),
  updatedAt: z.string(),
  // True when the exercise or its answer changed after the translation.
  stale: z.boolean(),
});
export const exerciseTranslation = z.object({ translation: translation.nullable() });
export const exerciseTranslationSaved = z.object({ translation });

const feedback = z.object({
  id,
  attemptId: id,
  mode: z.string(),
  solution: z.string(),
  hasImage: z.boolean(),
  feedback: z.string(),
  model: z.string(),
  createdAt: z.string(),
});
export const exerciseFeedbackSaved = z.object({ feedback });

const attempt = z.object({
  id,
  exerciseId: id,
  date: z.string(),
  result: z.enum(['correct', 'wrong']),
  hintUsed: z.boolean(),
  note: z.string(),
  createdAt: z.string(),
});
export const exerciseAttemptList = z.object({
  attempts: z.array(attempt.extend({ feedback: z.array(feedback) })),
});
export const exerciseAttemptOne = z.object({ attempt });

const file = z.object({
  id,
  exerciseId: id,
  role: z.string(),
  name: z.string(),
  contentType: z.string(),
  size: z.number().int(),
  createdAt: z.string(),
});
export const exerciseFileList = z.object({ files: z.array(file) });
export const exerciseFileOne = z.object({ file });
