// The tables. The Worker creates them by itself the first time it runs on an empty database.
export const schema = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
    salt TEXT NOT NULL, hash TEXT NOT NULL,
    fails INTEGER NOT NULL DEFAULT 0, locked_until INTEGER NOT NULL DEFAULT 0,
    reset_code TEXT, reset_until INTEGER,
    created_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, until INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id)`,
  // Accounts that use "Continue with Google". sub is Google's lasting number for a person; their email can change.
  // An account made with Google has an empty hash in users, which no password matches.
  `CREATE TABLE IF NOT EXISTS google (
    sub TEXT PRIMARY KEY, user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE)`,
  `CREATE TABLE IF NOT EXISTS invites (
    id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    slug TEXT NOT NULL UNIQUE, data TEXT NOT NULL, views INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS invites_user ON invites(user_id)`,
  // One row for each guest. listed = the host added them and sent them their own link;
  // the others replied from the general link. answer is null until they reply.
  `CREATE TABLE IF NOT EXISTS guests (
    id TEXT PRIMARY KEY, invite_id TEXT NOT NULL REFERENCES invites(id) ON DELETE CASCADE,
    code TEXT NOT NULL UNIQUE, name TEXT NOT NULL, seats INTEGER NOT NULL, listed INTEGER NOT NULL,
    answer TEXT CHECK (answer IN ('yes','no')), people INTEGER NOT NULL DEFAULT 0, note TEXT NOT NULL DEFAULT '',
    opened_at INTEGER, replied_at INTEGER, created_at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS guests_invite ON guests(invite_id)`
];
