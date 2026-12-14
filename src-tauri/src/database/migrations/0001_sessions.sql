-- The first desktop SQLite implementation created these tables before schema versioning.
CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    started_at INTEGER NOT NULL,
    has_feedback INTEGER NOT NULL,
    data TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS session_state (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    active_id TEXT REFERENCES sessions(id),
    legacy_imported INTEGER NOT NULL DEFAULT 0
);

INSERT OR IGNORE INTO session_state (id) VALUES (1);
