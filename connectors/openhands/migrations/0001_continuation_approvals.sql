CREATE TABLE continuation_approvals (
  approval_id TEXT PRIMARY KEY NOT NULL,
  principal TEXT NOT NULL,
  instance_id TEXT NOT NULL,
  origin TEXT NOT NULL,
  key_binding TEXT NOT NULL,
  conversation_id TEXT NOT NULL,
  leaf_event_id TEXT NOT NULL,
  task_sha256 TEXT NOT NULL,
  model TEXT NOT NULL,
  max_budget_usd REAL NOT NULL CHECK (max_budget_usd > 0),
  expires_at INTEGER NOT NULL,
  used_at INTEGER,
  UNIQUE (origin, conversation_id, leaf_event_id)
);
