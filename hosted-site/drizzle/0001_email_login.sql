ALTER TABLE accounts ADD COLUMN email TEXT;
--> statement-breakpoint
ALTER TABLE accounts ADD COLUMN password_hash TEXT;
--> statement-breakpoint
CREATE UNIQUE INDEX accounts_email ON accounts(email);
--> statement-breakpoint
CREATE TABLE sessions (
  digest TEXT PRIMARY KEY, account INTEGER NOT NULL REFERENCES accounts(id), expires INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX sessions_expiry ON sessions(expires);
--> statement-breakpoint
CREATE TABLE auth_limits (key TEXT PRIMARY KEY, attempts INTEGER NOT NULL, expires INTEGER NOT NULL);
