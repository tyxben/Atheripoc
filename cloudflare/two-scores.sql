-- Only for a v1 PLAYERS database. Run ONCE as a single D1 file import.
-- Keep the originals for recovery. Preserve IDs, moderation status and replay links.
ALTER TABLE scores RENAME TO scores_v1;
ALTER TABLE replays RENAME TO replays_v1;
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

INSERT INTO scores SELECT *,1 FROM scores_v1;
INSERT INTO replays SELECT * FROM replays_v1;
