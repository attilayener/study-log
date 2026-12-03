import type { Request, Response, Router } from 'express';
import type { Pool } from 'pg';

import { auditChange } from '../audit-log.js';
import { claudeSlots } from '../claude-call.js';
import { inTransaction } from '../sql.js';
import { parseId, requestIdOf } from '../standard/http.js';
import { TranslationError, type Translator } from '../translation.js';
import {
  getSavedTranslation,
  getTranslation,
  getTranslationSource,
  upsertTranslation,
} from './queries.js';
import { busy, isMissingReference, notFound } from './responses.js';

// The Korean translation of one exercise (#31): /api/exercises/:id/translation, added to the exercise router.
export function addTranslationRoutes(router: Router, pool: Pool, translator: Translator) {
  // Exercises being translated right now: a second request for one is answered 409 instead of
  // paying for the same translation twice.
  const translating = new Set<number>();

  // `{ translation: null }` until one is made. `stale` says the exercise or its answer changed after it was made.
  router.get('/:id/translation', async (req, res) => {
    const translation = await getTranslation(pool, parseId(req.params.id, 'exercise'));
    if (translation === undefined) return void res.status(404).json(notFound);
    res.json({ translation });
  });

  // Translates the exercise and its answer as they are now with Claude, replacing the previous
  // translation. Nothing is saved when the translation fails.
  router.post('/:id/translation', async (req, res) => {
    // Only a JSON request, which another site's page cannot send without a CORS preflight this
    // server never allows: translating costs money, so a form or a no-cors fetch must not start it.
    if (!req.is('application/json'))
      return void res.status(415).json({ error: 'Send the translation request as JSON' });
    const id = parseId(req.params.id, 'exercise');
    if (translating.has(id))
      return void res.status(409).json({ error: 'This problem is already being translated' });
    if (!claudeSlots.enter()) return void busy(res);
    translating.add(id);
    try {
      await translate(id, req, res);
    } finally {
      claudeSlots.leave();
      translating.delete(id);
    }
  });

  const translate = async (id: number, req: Request, res: Response) => {
    const source = await getTranslationSource(pool, id);
    if (!source) return void res.status(404).json(notFound);
    // A request the person gave up on (tab closed) stops the paid call too, as for extraction, and
    // frees its slot at once (#337).
    const stop = new AbortController();
    res.on('close', () => {
      if (!res.writableFinished) stop.abort();
    });
    let translated;
    try {
      translated = await translator({
        ...source,
        signal: stop.signal,
        requestId: requestIdOf(res),
      });
    } catch (error) {
      if (stop.signal.aborted) return;
      if (!(error instanceof TranslationError)) throw error;
      return void res.status(error.status).json({ error: error.message });
    }
    // Nothing is saved for a request that is gone.
    if (stop.signal.aborted) return;
    try {
      await inTransaction(pool, async (client) => {
        await upsertTranslation(client, id, translated, source);
        await auditChange(req, res, client, 'update', 'exercise_translation', id, {
          exerciseId: id,
          model: translated.model,
        });
      });
    } catch (error) {
      // The exercise was deleted while it was being translated.
      if (!isMissingReference(error)) throw error;
      return void res.status(404).json(notFound);
    }
    const saved = await getSavedTranslation(pool, id);
    if (!saved) return void res.status(404).json(notFound);
    res.json({ translation: saved });
  };
}
