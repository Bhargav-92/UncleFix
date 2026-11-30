CREATE TABLE accounts (
  id INTEGER PRIMARY KEY, identity TEXT UNIQUE NOT NULL, name TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('customer','worker')), city TEXT NOT NULL DEFAULT 'Mumbai'
);
--> statement-breakpoint
CREATE TABLE jobs (
  id TEXT PRIMARY KEY, customer INTEGER NOT NULL REFERENCES accounts(id),
  city TEXT NOT NULL COLLATE NOCASE, chosen INTEGER, stage TEXT NOT NULL DEFAULT 'Open',
  data TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 0, claimed TEXT
);
