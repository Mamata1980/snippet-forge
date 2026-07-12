import Database from 'better-sqlite3';
import path from 'path';

// In production (Render/Railway/Fly.io), set DATABASE_PATH to the persistent volume mount point.
// Example: DATABASE_PATH=/var/data/database.db
// Falls back to project root for local development.
const dbPath = process.env.DATABASE_PATH
  ? path.resolve(process.env.DATABASE_PATH)
  : path.resolve(process.cwd(), 'database.db');

// Declare global to prevent multiple connections during Next.js hot reloads
declare global {
  var dbInstance: Database.Database | undefined;
}

export const db = globalThis.dbInstance || new Database(dbPath);

if (process.env.NODE_ENV !== 'production') {
  globalThis.dbInstance = db;
}

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Initialize database schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    plan TEXT DEFAULT 'free', -- 'free' or 'pro'
    stripe_customer_id TEXT,
    stripe_subscription_id TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS snippets (
    id TEXT PRIMARY KEY, -- cryptographic random hex string
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    language TEXT NOT NULL,
    is_public INTEGER DEFAULT 1, -- 1 = public, 0 = private
    views INTEGER DEFAULT 0,
    copies INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS tags (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    snippet_id TEXT NOT NULL,
    name TEXT NOT NULL,
    FOREIGN KEY (snippet_id) REFERENCES snippets(id) ON DELETE CASCADE,
    UNIQUE(snippet_id, name)
  );
`);
