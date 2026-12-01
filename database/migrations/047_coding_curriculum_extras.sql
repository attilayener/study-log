-- Curriculum extras (#558): when an extra problem is good to solve ("풀기 좋은 시점"), and the notes
-- of the stage summary sheet ("먼저 익힐 것"), one per stage and topic.
ALTER TABLE coding_goal_items ADD COLUMN IF NOT EXISTS when_to_solve text NOT NULL DEFAULT ''
  CHECK (length(when_to_solve) <= 200);

CREATE TABLE IF NOT EXISTS coding_topic_notes (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  group_name  text NOT NULL CHECK (length(group_name) BETWEEN 1 AND 100),
  topic       text NOT NULL CHECK (length(topic) BETWEEN 1 AND 100),
  learn_first text NOT NULL DEFAULT '' CHECK (length(learn_first) <= 2000),
  position    int NOT NULL DEFAULT 0,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT coding_topic_notes_group_topic_key UNIQUE (group_name, topic)
);
