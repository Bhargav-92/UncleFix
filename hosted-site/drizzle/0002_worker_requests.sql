CREATE TABLE worker_requests (
  account INTEGER PRIMARY KEY REFERENCES accounts(id),
  city TEXT NOT NULL, trade TEXT NOT NULL, created INTEGER NOT NULL DEFAULT (unixepoch()),
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','declined'))
);
