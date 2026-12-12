import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export interface DbUser {
  id: number;
  email: string;
  password_hash: string;
  role: 'parent' | 'admin';
  display_name: string;
  created_at: number;
}

export interface DbSession {
  token_hash: string;
  user_id: number;
  csrf_token: string;
  expires_at: number;
  created_at: number;
}

export interface DbAuditLog {
  id: number;
  event_type: string;
  severity: 'info' | 'warn' | 'high';
  ip: string;
  path: string;
  actor_email: string;
  detail: string;
  created_at: number;
}

const DATA_DIR = process.env.VERCEL
  ? path.join('/tmp', 'cyberaventure-data')
  : path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'cyberaventure.db');

let dbInstance: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;

  let db: DatabaseSync;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
    }
    db = new DatabaseSync(DB_PATH);
    try {
      fs.chmodSync(DB_PATH, 0o600);
    } catch {
      // Ignore on filesystems that do not support POSIX chmod
    }
    db.exec('PRAGMA journal_mode = WAL;');
  } catch {
    db = new DatabaseSync(':memory:');
  }
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA secure_delete = ON;');
  db.exec('PRAGMA busy_timeout = 5000;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('parent', 'admin')),
      display_name TEXT NOT NULL DEFAULT '',
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      csrf_token TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS password_resets (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      expires_at INTEGER NOT NULL,
      used INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS progress_records (
      user_id INTEGER PRIMARY KEY,
      payload_json TEXT NOT NULL,
      updated_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type TEXT NOT NULL,
      severity TEXT NOT NULL CHECK (severity IN ('info', 'warn', 'high')),
      ip TEXT NOT NULL,
      path TEXT NOT NULL,
      actor_email TEXT NOT NULL DEFAULT '',
      detail TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);
    CREATE INDEX IF NOT EXISTS idx_password_resets_user_id ON password_resets(user_id);
    CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at);
  `);

  dbInstance = db;
  return db;
}

export function hasAdminUser(): boolean {
  const db = getDb();
  const row = db
    .prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'admin'")
    .get() as { count: number } | undefined;
  return (row?.count ?? 0) > 0;
}

export function findUserByEmail(email: string): DbUser | null {
  const db = getDb();
  const row = db
    .prepare('SELECT id, email, password_hash, role, display_name, created_at FROM users WHERE email = ?')
    .get(email) as DbUser | undefined;
  return row ?? null;
}

export function findUserById(id: number): DbUser | null {
  const db = getDb();
  const row = db
    .prepare('SELECT id, email, password_hash, role, display_name, created_at FROM users WHERE id = ?')
    .get(id) as DbUser | undefined;
  return row ?? null;
}

export function createUser(
  email: string,
  passwordHash: string,
  role: 'parent' | 'admin',
  displayName: string
): DbUser {
  const db = getDb();
  const now = Date.now();
  const stmt = db.prepare(
    'INSERT INTO users (email, password_hash, role, display_name, created_at) VALUES (?, ?, ?, ?, ?)'
  );
  const res = stmt.run(email, passwordHash, role, displayName, now);
  return {
    id: Number(res.lastInsertRowid),
    email,
    password_hash: passwordHash,
    role,
    display_name: displayName,
    created_at: now,
  };
}

export function updateUserPassword(userId: number, passwordHash: string): void {
  const db = getDb();
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(passwordHash, userId);
  // Revoke all existing sessions on password change
  db.prepare('DELETE FROM sessions WHERE user_id = ?').run(userId);
}

export function createSession(
  tokenHash: string,
  userId: number,
  csrfToken: string,
  ttlMs = 24 * 60 * 60 * 1000
): void {
  const db = getDb();
  const now = Date.now();
  db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(now);
  db.prepare(
    'INSERT INTO sessions (token_hash, user_id, csrf_token, expires_at, created_at) VALUES (?, ?, ?, ?, ?)'
  ).run(tokenHash, userId, csrfToken, now + ttlMs, now);
}

export function findActiveSession(tokenHash: string): (DbSession & { user: DbUser }) | null {
  const db = getDb();
  const now = Date.now();
  const row = db
    .prepare(
      `SELECT s.token_hash, s.user_id, s.csrf_token, s.expires_at, s.created_at,
              u.id, u.email, u.password_hash, u.role, u.display_name, u.created_at AS user_created_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > ?`
    )
    .get(tokenHash, now) as
    | (DbSession & {
        id: number;
        email: string;
        password_hash: string;
        role: 'parent' | 'admin';
        display_name: string;
        user_created_at: number;
      })
    | undefined;

  if (!row) return null;
  return {
    token_hash: row.token_hash,
    user_id: row.user_id,
    csrf_token: row.csrf_token,
    expires_at: row.expires_at,
    created_at: row.created_at,
    user: {
      id: row.id,
      email: row.email,
      password_hash: row.password_hash,
      role: row.role,
      display_name: row.display_name,
      created_at: row.user_created_at,
    },
  };
}

export function deleteSession(tokenHash: string): void {
  const db = getDb();
  db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
}

export function countActiveSessions(): number {
  const db = getDb();
  const row = db
    .prepare('SELECT COUNT(*) AS count FROM sessions WHERE expires_at > ?')
    .get(Date.now()) as { count: number } | undefined;
  return row?.count ?? 0;
}

export function createPasswordReset(
  tokenHash: string,
  userId: number,
  ttlMs = 15 * 60 * 1000
): number {
  const db = getDb();
  const now = Date.now();
  const expiresAt = now + ttlMs;
  // Invalidate previous unused reset links for this user
  db.prepare('UPDATE password_resets SET used = 1 WHERE user_id = ? AND used = 0').run(userId);
  db.prepare(
    'INSERT INTO password_resets (token_hash, user_id, expires_at, used, created_at) VALUES (?, ?, ?, 0, ?)'
  ).run(tokenHash, userId, expiresAt, now);
  return expiresAt;
}

export function consumePasswordReset(
  tokenHash: string
): { ok: true; userId: number } | { ok: false; reason: 'invalid' | 'expired' | 'used' } {
  const db = getDb();
  const now = Date.now();
  // Atomic single-statement consumption prevents TOCTOU race conditions on reset tokens
  const updateRes = db
    .prepare(
      'UPDATE password_resets SET used = 1 WHERE token_hash = ? AND used = 0 AND expires_at > ?'
    )
    .run(tokenHash, now);

  const row = db
    .prepare('SELECT user_id, expires_at, used FROM password_resets WHERE token_hash = ?')
    .get(tokenHash) as { user_id: number; expires_at: number; used: number } | undefined;

  if (Number(updateRes.changes) === 1 && row) {
    return { ok: true, userId: row.user_id };
  }

  if (!row) return { ok: false, reason: 'invalid' };
  if (now > row.expires_at) {
    db.prepare('UPDATE password_resets SET used = 1 WHERE token_hash = ?').run(tokenHash);
    return { ok: false, reason: 'expired' };
  }
  return { ok: false, reason: 'used' };
}

export function saveUserProgress(userId: number, payloadJson: string): void {
  const db = getDb();
  const now = Date.now();
  db.prepare(
    `INSERT INTO progress_records (user_id, payload_json, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET payload_json = excluded.payload_json, updated_at = excluded.updated_at`
  ).run(userId, payloadJson, now);
}

export function getUserProgress(userId: number): string | null {
  const db = getDb();
  const row = db
    .prepare('SELECT payload_json FROM progress_records WHERE user_id = ?')
    .get(userId) as { payload_json: string } | undefined;
  return row?.payload_json ?? null;
}

export function logSecurityEvent(params: {
  eventType: string;
  severity: 'info' | 'warn' | 'high';
  ip: string;
  path: string;
  actorEmail?: string;
  detail: string;
}): void {
  const db = getDb();
  db.prepare(
    `INSERT INTO audit_logs (event_type, severity, ip, path, actor_email, detail, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    params.eventType.slice(0, 64),
    params.severity,
    params.ip.slice(0, 64),
    params.path.slice(0, 128),
    (params.actorEmail ?? '').slice(0, 120),
    params.detail.slice(0, 280),
    Date.now()
  );
  // Enforce bounded retention (keep most recent 1000 audit entries to prevent disk exhaustion)
  db.prepare(
    `DELETE FROM audit_logs WHERE id NOT IN (SELECT id FROM audit_logs ORDER BY id DESC LIMIT 1000)`
  ).run();
}

export function getRecentAuditLogs(limit = 40): DbAuditLog[] {
  const db = getDb();
  const safeLimit = Math.max(1, Math.min(100, Math.floor(limit)));
  return db
    .prepare(
      `SELECT id, event_type, severity, ip, path, actor_email, detail, created_at
       FROM audit_logs
       ORDER BY id DESC
       LIMIT ?`
    )
    .all(safeLimit) as unknown as DbAuditLog[];
}
