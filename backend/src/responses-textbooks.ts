import { z } from 'zod/v4';

import { sentenceKinds } from './key-sentences.js';

// What the textbook, contents and exercise routes under /api/textbooks send (#671). `src/openapi.ts` names them in each
// route's `response`, and the route's API test checks a real answer with `expectResponse`.
const id = z.number().int();

export const textbookFields = z.object({
  title: z.string(),
  author: z.string(),
  edition: z.string(),
});
const textbook = textbookFields.extend({ id });

export const textbookListResponse = z.object({ textbooks: z.array(textbook) });
export const textbookResponse = z.object({ textbook });
// What a store link was read as: the form fields, nothing saved.
export const textbookDraftResponse = z.object({ textbook: textbookFields });

const contentEntry = z.object({
  id,
  parentId: id.nullable(),
  number: z.string(),
  title: z.string(),
});
// A chapter with its sections below it. The entries go as deep as the person made them, and the generated document
// cannot hold a schema that refers to itself, so `children` is described as a list of entries of this same shape.
const contentNode = contentEntry.extend({
  children: z
    .array(z.record(z.string(), z.unknown()))
    .describe(
      'The entries below this one, each with the same fields (id, parentId, number, title, children)',
    ),
});

export const contentTreeResponse = z.object({ contents: z.array(contentNode) });
export const contentResponse = z.object({ content: contentEntry });

const exercise = z.object({
  id,
  textbookId: id,
  contentId: id,
  number: z.string(),
  body: z.string(),
  important: z.boolean(),
});

export const exerciseListResponse = z.object({ exercises: z.array(exercise) });
export const exerciseResponse = z.object({ exercise });
export const answersSavedResponse = z.object({ saved: z.number().int() });

// Problems or answers read from a file, for review; nothing is saved.
export const extractionResponse = z.object({
  items: z.array(z.object({ number: z.string(), body: z.string(), answer: z.string().nullable() })),
  model: z.string(),
});

export const keySentencesResponse = z.object({
  sentences: z.array(z.object({ kind: z.enum(sentenceKinds), text: z.string() })),
  model: z.string(),
});
