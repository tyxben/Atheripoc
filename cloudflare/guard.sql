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
