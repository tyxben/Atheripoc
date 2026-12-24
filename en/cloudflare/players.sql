-- Shared by both language sites. Keep existing gallery databases independent.
CREATE TABLE IF NOT EXISTS players (
 id INTEGER PRIMARY KEY, nick TEXT NOT NULL, canonical TEXT NOT NULL UNIQUE,
 recovery TEXT NOT NULL UNIQUE, title TEXT NOT NULL DEFAULT '', created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
 digest TEXT PRIMARY KEY, player INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE, expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS session_expiry ON sessions(expires);
CREATE TABLE IF NOT EXISTS attempts (
 digest TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS attempts_expiry ON attempts(expires);
CREATE TABLE IF NOT EXISTS tickets (
 id TEXT PRIMARY KEY, kind TEXT NOT NULL, mode INTEGER NOT NULL, started INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS tickets_expiry ON tickets(started);
CREATE TABLE IF NOT EXISTS scores (
 id INTEGER PRIMARY KEY, player INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
 day INTEGER NOT NULL, ticket TEXT NOT NULL UNIQUE, kind TEXT NOT NULL, mode INTEGER NOT NULL,
 score INTEGER NOT NULL, stage INTEGER NOT NULL, win INTEGER NOT NULL, gold INTEGER NOT NULL,
 grazes INTEGER NOT NULL, dunks INTEGER NOT NULL, seconds INTEGER NOT NULL,
 status TEXT NOT NULL CHECK(status IN ('ok','review','hidden')), created INTEGER NOT NULL,
 slot INTEGER NOT NULL DEFAULT 1 CHECK(slot IN (1,2)),
 UNIQUE(player,day,slot)
);
CREATE INDEX IF NOT EXISTS standings_v2 ON scores(kind,mode,status,day,score DESC);
CREATE TABLE IF NOT EXISTS replays (
 score_id INTEGER PRIMARY KEY REFERENCES scores(id) ON DELETE CASCADE, film TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS awards (
 player INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE, badge TEXT NOT NULL,
 PRIMARY KEY(player,badge)
);
CREATE TRIGGER IF NOT EXISTS retire_replay_v2 AFTER UPDATE OF status ON scores
 WHEN NEW.status!='review' BEGIN DELETE FROM replays WHERE score_id=NEW.id; END;

-- Apply only to the shared PLAYERS binding. Idempotent and additive.
CREATE TABLE IF NOT EXISTS arcade_budget (
 day INTEGER PRIMARY KEY, spent INTEGER NOT NULL CHECK(spent >= 0)
);
CREATE INDEX IF NOT EXISTS player_display_name ON players(nick);

-- A small allocation per Worker isolate amortizes the cost of guarding reads.
CREATE TABLE IF NOT EXISTS arcade_reads (
 day INTEGER PRIMARY KEY, spent INTEGER NOT NULL CHECK(spent >= 0),
 granted INTEGER NOT NULL CHECK(granted BETWEEN 1 AND 8)
);

-- One shared row per publisher in PLAYERS. A withdrawal doesn't reclaim a publication.
CREATE TABLE IF NOT EXISTS publication_quota (
 player INTEGER PRIMARY KEY, day INTEGER NOT NULL, used INTEGER NOT NULL CHECK(used BETWEEN 0 AND 3)
);
