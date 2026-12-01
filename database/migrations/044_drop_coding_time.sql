-- Remove time tracking from the Algorithms page (#554). The attempts keep their date, result,
-- language and notes; the minutes are dropped. Study logs made from an attempt earlier stay.
-- `study_log_id` stays as it is, unread and unwritten: a database set up before the migration
-- history replays 024, which indexes that column (migrations.integration.test.ts), so the column
-- cannot be dropped without editing an applied file.
ALTER TABLE coding_attempts DROP COLUMN IF EXISTS minutes;
