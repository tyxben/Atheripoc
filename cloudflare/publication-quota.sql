-- One shared row per publisher in PLAYERS. A withdrawal doesn't reclaim a publication.
CREATE TABLE IF NOT EXISTS publication_quota (
 player INTEGER PRIMARY KEY, day INTEGER NOT NULL, used INTEGER NOT NULL CHECK(used BETWEEN 0 AND 3)
);
