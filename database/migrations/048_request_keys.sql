-- Retry keys for the create routes (#582). The screen sends one Idempotency-Key per user action; a retry with
-- the same key gets the first answer back instead of adding the record again.
-- fingerprint: SHA-256 (hex) of the method, the path and the parsed body, so a key reused for a different
-- request is refused. answer: the status and JSON the first request answered with. Old keys are deleted by the API.
CREATE TABLE IF NOT EXISTS request_keys (
  key uuid PRIMARY KEY,
  fingerprint text NOT NULL CHECK (fingerprint ~ '^[0-9a-f]{64}$'),
  answer json NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS request_keys_created_at_idx ON request_keys (created_at);
