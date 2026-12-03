import type { Response } from 'express';

export const notFound = { error: 'Exercise not found' };
export const answerNotFound = { error: 'Answer not found' };

// Most pages of one PDF that extraction reads at once (#267): about a chapter of exercises. More
// would be paid for and then refused as too much to read.
export const maxExtractionPages = 30;

// The answer when every paid-call slot is taken: try again shortly.
export const busy = (res: Response) => {
  res.set('retry-after', '5');
  res.status(503).json({ error: 'Too many files are being read or translated. Try again shortly' });
};

/** The foreign key of a row that points at something deleted (or never there) failed. */
export const isMissingReference = (error: unknown) => (error as { code?: string }).code === '23503';
