-- Additive, idempotent. Run once per gallery (DB and DB_EN).
CREATE TABLE IF NOT EXISTS friend_links (
 code TEXT PRIMARY KEY, receipt TEXT NOT NULL UNIQUE, expires INTEGER NOT NULL, body TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS friend_expiry ON friend_links(expires);
CREATE TABLE IF NOT EXISTS gallery_owner (
 kind TEXT NOT NULL, item INTEGER NOT NULL, player INTEGER NOT NULL,
 PRIMARY KEY(kind,item)
);
CREATE TABLE IF NOT EXISTS gallery_votes (
 kind TEXT NOT NULL, item INTEGER NOT NULL, player INTEGER NOT NULL,
 PRIMARY KEY(kind,item,player)
);
CREATE TABLE IF NOT EXISTS gallery_strikes (
 player INTEGER PRIMARY KEY, strikes INTEGER NOT NULL DEFAULT 0
);
CREATE TRIGGER IF NOT EXISTS gallery_forget AFTER DELETE ON moderation
BEGIN
 DELETE FROM gallery_owner WHERE kind=OLD.kind AND item=OLD.item_id;
 DELETE FROM gallery_votes WHERE kind=OLD.kind AND item=OLD.item_id;
END;
CREATE TRIGGER IF NOT EXISTS gallery_decision AFTER UPDATE OF status,flagged ON moderation
BEGIN
 DELETE FROM gallery_votes WHERE kind=NEW.kind AND item=NEW.item_id AND NEW.flagged=0;
 INSERT INTO gallery_strikes(player,strikes)
 SELECT player,1 FROM gallery_owner WHERE kind=NEW.kind AND item=NEW.item_id AND NEW.status='hidden' AND OLD.status!='hidden'
 ON CONFLICT(player) DO UPDATE SET strikes=strikes+1;
 UPDATE gallery_strikes SET strikes=max(0,strikes-1)
 WHERE OLD.status='hidden' AND NEW.status='approved' AND player=(SELECT player FROM gallery_owner WHERE kind=NEW.kind AND item=NEW.item_id);
END;
