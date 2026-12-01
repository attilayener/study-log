-- The answer code of an algorithm attempt (#557), up to 20,000 characters. One code per attempt, so
-- each new solve keeps its own code and older code can be compared. `language` already exists.
ALTER TABLE coding_attempts ADD COLUMN IF NOT EXISTS code text NOT NULL DEFAULT ''
  CHECK (length(code) <= 20000);
