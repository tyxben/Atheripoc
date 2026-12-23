CREATE TABLE IF NOT EXISTS runs (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 body TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS cards (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 summary TEXT NOT NULL,
 body TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS weapons (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 summary TEXT NOT NULL,
 body TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS run_retry ON runs(json_extract(body,'$.runId'));
CREATE TABLE IF NOT EXISTS moderation (
 kind TEXT NOT NULL CHECK(kind IN ('cards','weapons')),
 item_id INTEGER NOT NULL,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','hidden')),
 receipt TEXT UNIQUE,
 flagged INTEGER NOT NULL DEFAULT 0,
 PRIMARY KEY(kind,item_id)
);
CREATE INDEX IF NOT EXISTS review_queue ON moderation(kind,status,item_id);

CREATE TRIGGER IF NOT EXISTS forget_cards AFTER DELETE ON cards
BEGIN
 DELETE FROM moderation WHERE kind='cards' AND item_id=OLD.id;
END;
CREATE TRIGGER IF NOT EXISTS trim_cards AFTER UPDATE OF status ON moderation
WHEN NEW.kind='cards'
BEGIN
 DELETE FROM cards WHERE id IN (
  SELECT item_id FROM moderation WHERE kind='cards' AND status=NEW.status ORDER BY item_id DESC LIMIT -1 OFFSET 100
 );
END;
INSERT OR IGNORE INTO moderation(kind,item_id) SELECT 'cards',id FROM cards;

CREATE TRIGGER IF NOT EXISTS forget_weapons AFTER DELETE ON weapons
BEGIN
 DELETE FROM moderation WHERE kind='weapons' AND item_id=OLD.id;
END;
CREATE TRIGGER IF NOT EXISTS trim_weapons AFTER UPDATE OF status ON moderation
WHEN NEW.kind='weapons'
BEGIN
 DELETE FROM weapons WHERE id IN (
  SELECT item_id FROM moderation WHERE kind='weapons' AND status=NEW.status ORDER BY item_id DESC LIMIT -1 OFFSET 100
 );
END;
INSERT OR IGNORE INTO moderation(kind,item_id) SELECT 'weapons',id FROM weapons;
