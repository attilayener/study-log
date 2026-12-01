-- A memo per algorithm problem (#556), up to 50,000 characters like the study log memo. It holds
-- Markdown, for example an answer pasted from Claude, and is shown the way a study log memo is.
-- The notes of the attempts stay where they are.
ALTER TABLE coding_problems ADD COLUMN IF NOT EXISTS memo text NOT NULL DEFAULT ''
  CHECK (length(memo) <= 50000);
