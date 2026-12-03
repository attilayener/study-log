import {
  chapterExists,
  type Db,
  type Exercise,
  insertAnswer,
  insertExercise,
  listChapterExercises,
  lockChapterExercises,
  upsertAnswers,
} from './queries.js';

// The rules of saving exercises in bulk (#583). Each function runs inside the caller's transaction and
// answers `{ status, body }`; the route commits only below 400 and writes the audit line.

export type Reply<T = unknown> = { status: number; body: T };

export const contentNotFound = { error: 'Contents entry not found' };
export const answersGone = {
  error: 'Some problems are no longer in this section. Reload and match again',
};

/** Saves reviewed problems into the chapter, each with its answer when it has one, and answers the chapter's whole list. */
export async function saveBulk(
  client: Db,
  textbookId: number,
  contentId: number,
  exercises: { number: string; body: string; important: boolean; answer: string | null }[],
): Promise<Reply<{ error: string } | { exercises: Exercise[] }>> {
  // Held until the end, so the chapter cannot be deleted halfway through.
  if (!(await chapterExists(client, textbookId, contentId, 'share')))
    return { status: 404, body: contentNotFound };
  for (const exercise of exercises) {
    const saved = await insertExercise(client, textbookId, contentId, exercise);
    if (exercise.answer !== null) await insertAnswer(client, saved.id, exercise.answer);
  }
  return {
    status: 201,
    body: { exercises: await listChapterExercises(client, textbookId, contentId) },
  };
}

/** Saves answers matched to exercises of the chapter, replacing answers already there. */
export async function saveAnswers(
  client: Db,
  textbookId: number,
  contentId: number,
  answers: { exerciseId: number; body: string }[],
): Promise<Reply<{ error: string } | { saved: number }>> {
  if (!(await chapterExists(client, textbookId, contentId)))
    return { status: 404, body: contentNotFound };
  const ids = answers.map((answer) => answer.exerciseId);
  // Locked, so none of them is deleted or moved before the answers are in.
  if ((await lockChapterExercises(client, textbookId, contentId, ids)) !== ids.length)
    return { status: 400, body: answersGone };
  await upsertAnswers(
    client,
    ids,
    answers.map((answer) => answer.body),
  );
  return { status: 200, body: { saved: answers.length } };
}
