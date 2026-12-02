import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
let connection: DatabaseSync | undefined;
export function database(): DatabaseSync {
  if (connection) return connection;
  const filename = process.env.DATABASE_PATH || path.join(process.cwd(), ".data", "mujeen.sqlite");
  if (filename !== ":memory:") fs.mkdirSync(path.dirname(path.resolve(/* turbopackIgnore: true */ filename)), { recursive: true });
  const db = new DatabaseSync(filename);
  db.exec("PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;");
  db.exec([
    "CREATE TABLE IF NOT EXISTS schema_migrations(version INTEGER PRIMARY KEY);",
    "CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,email TEXT NOT NULL UNIQUE COLLATE NOCASE,name TEXT NOT NULL,password_hash TEXT NOT NULL,locale TEXT NOT NULL DEFAULT 'th',interests TEXT NOT NULL DEFAULT '[]',created_at INTEGER NOT NULL);",
    "CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,expires_at INTEGER NOT NULL);",
    "CREATE INDEX IF NOT EXISTS session_expiry ON sessions(expires_at);",
    "CREATE TABLE IF NOT EXISTS bookmarks(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,article_id TEXT NOT NULL,created_at INTEGER NOT NULL,PRIMARY KEY(user_id,article_id));",
    "CREATE TABLE IF NOT EXISTS quiz_answers(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,question_id TEXT NOT NULL,choice INTEGER NOT NULL,correct_index INTEGER NOT NULL,awarded INTEGER NOT NULL CHECK(awarded IN (0,10)),created_at INTEGER NOT NULL,PRIMARY KEY(user_id,question_id));",
    "CREATE TABLE IF NOT EXISTS points_ledger(id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,reference TEXT NOT NULL,points INTEGER NOT NULL CHECK(points>=0),created_at INTEGER NOT NULL,UNIQUE(user_id,reference));",
    "CREATE TABLE IF NOT EXISTS bookings(id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,service_id TEXT NOT NULL,preferred_date TEXT,notes TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'requested' CHECK(status IN ('requested','cancelled')),idempotency_key TEXT NOT NULL,created_at INTEGER NOT NULL,UNIQUE(user_id,idempotency_key));",
    "CREATE TABLE IF NOT EXISTS rate_limits(key TEXT PRIMARY KEY,count INTEGER NOT NULL,reset_at INTEGER NOT NULL);",
    "INSERT OR IGNORE INTO schema_migrations(version) VALUES(1);",
    "CREATE TABLE IF NOT EXISTS identities(provider TEXT NOT NULL,subject TEXT NOT NULL,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,created_at INTEGER NOT NULL,PRIMARY KEY(provider,subject),UNIQUE(provider,user_id));",
    "CREATE TABLE IF NOT EXISTS oauth_flows(state_hash TEXT PRIMARY KEY,cookie_hash TEXT NOT NULL,nonce TEXT NOT NULL,verifier TEXT NOT NULL,user_id TEXT REFERENCES users(id) ON DELETE CASCADE,locale TEXT NOT NULL,return_to TEXT NOT NULL,expires_at INTEGER NOT NULL);",
    "CREATE TABLE IF NOT EXISTS consents(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,purpose TEXT NOT NULL,granted INTEGER NOT NULL CHECK(granted IN (0,1)),policy_version TEXT NOT NULL,updated_at INTEGER NOT NULL,PRIMARY KEY(user_id,purpose));",
    "INSERT OR IGNORE INTO schema_migrations(version) VALUES(2);",
    "CREATE TABLE IF NOT EXISTS tarot_history(id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,card_ids TEXT NOT NULL,created_at INTEGER NOT NULL,idempotency_key TEXT NOT NULL,UNIQUE(user_id,idempotency_key));",
    "CREATE INDEX IF NOT EXISTS tarot_history_owner ON tarot_history(user_id,created_at DESC);",
    "INSERT OR IGNORE INTO schema_migrations(version) VALUES(3);",
    "CREATE TABLE IF NOT EXISTS password_resets(token_hash TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,expires_at INTEGER NOT NULL);",
    "CREATE INDEX IF NOT EXISTS reset_owner ON password_resets(user_id);",
    "INSERT OR IGNORE INTO schema_migrations(version) VALUES(4);"
  ].join("\n"));
  // Existing records remain explicitly tied to the former 22-card deck.
  db.exec("BEGIN IMMEDIATE");
  try {
    const columns=db.prepare('PRAGMA table_info(tarot_history)').all() as {name:string}[];
    if(!columns.some(c=>c.name==='deck_version'))db.exec("ALTER TABLE tarot_history ADD COLUMN deck_version TEXT NOT NULL DEFAULT 'rws22'");
    if(!columns.some(c=>c.name==='topic'))db.exec("ALTER TABLE tarot_history ADD COLUMN topic TEXT NOT NULL DEFAULT 'overview'");
    db.exec('INSERT OR IGNORE INTO schema_migrations(version) VALUES(5); COMMIT');
  } catch(error){db.exec('ROLLBACK');throw error}
  connection = db;
  return db;
}
export function transaction<T>(action: (db: DatabaseSync) => T): T {
  const db = database(); db.exec("BEGIN IMMEDIATE");
  try { const result=action(db); db.exec("COMMIT"); return result; }
  catch(error) { db.exec("ROLLBACK"); throw error; }
}
export function closeDatabase() { connection?.close(); connection=undefined; }
