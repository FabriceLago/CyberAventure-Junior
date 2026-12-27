import crypto from 'node:crypto';
import type { Request, Response } from 'express';

export interface EnvConfig {
  nodeEnv: 'development' | 'production' | 'test';
  port: number;
  appUrl: string;
  allowedOrigins: string[];
  adminPasscode: string;
  sessionSecret: string;
  isProduction: boolean;
}

let cachedEnv: EnvConfig | null = null;

export function getEnvConfig(): EnvConfig {
  if (cachedEnv) return cachedEnv;

  const rawEnv = process.env.NODE_ENV ?? 'development';
  const isVercelProd = process.env.VERCEL_ENV === 'production';
  const nodeEnv: EnvConfig['nodeEnv'] =
    rawEnv === 'production' || isVercelProd
      ? 'production'
      : rawEnv === 'test'
      ? 'test'
      : 'development';
  const isProduction = nodeEnv === 'production';

  const parsedPort = Number.parseInt(process.env.PORT ?? '3000', 10);
  const port = Number.isFinite(parsedPort) && parsedPort > 0 && parsedPort < 65536 ? parsedPort : 3000;

  const appUrl = (process.env.APP_URL ?? '').trim();
  const extraOrigins = (process.env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const allowedOrigins: string[] = [];
  const vercelHosts = [
    process.env.VERCEL_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
  ]
    .map((h) => (h ?? '').trim())
    .filter(Boolean);

  for (const rawUrl of [appUrl, ...extraOrigins, ...vercelHosts.map((h) => `https://${h}`)]) {
    if (!rawUrl) continue;
    try {
      allowedOrigins.push(new URL(rawUrl).origin);
    } catch {
      // Ignore malformed origin entries
    }
  }

  // Session secret: read from server env or use strong ephemeral in-memory random bytes (never hardcoded)
  const sessionSecret =
    process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 32
      ? process.env.SESSION_SECRET.trim()
      : crypto.randomBytes(32).toString('hex');

  const adminPasscode = (process.env.ADMIN_PASSCODE ?? '').trim();

  cachedEnv = {
    nodeEnv,
    port,
    appUrl,
    allowedOrigins: Array.from(new Set(allowedOrigins)),
    adminPasscode,
    sessionSecret,
    isProduction,
  };

  return cachedEnv;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 }).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

// Precomputed dummy scrypt hash used to equalize login latency when an account does not exist
export const DUMMY_PASSWORD_HASH = hashPassword(crypto.randomBytes(24).toString('hex'));

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function safeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

export function generateOpaqueToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString('base64url');
}

export function validateEmail(email: unknown): string | null {
  if (typeof email !== 'string') return null;
  const normalized = email.trim().toLowerCase();
  if (normalized.length < 5 || normalized.length > 120) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalized)) return null;
  return normalized;
}

export function validateStrongPassword(password: unknown): { ok: boolean; error?: string } {
  if (typeof password !== 'string') {
    return { ok: false, error: 'Le mot de passe est obligatoire.' };
  }
  if (password.length < 10 || password.length > 128) {
    return { ok: false, error: 'Le mot de passe doit contenir entre 10 et 128 caractères.' };
  }
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
    return {
      ok: false,
      error: 'Le mot de passe doit inclure une majuscule, une minuscule et un chiffre.',
    };
  }
  return { ok: true };
}

export function sanitizeDisplayName(name: unknown, maxLen = 24): string {
  if (typeof name !== 'string') return '';
  return name.replace(/[\u0000-\u001F\u007F<>]/g, '').trim().slice(0, maxLen);
}

export function getClientIp(req: Request): string {
  // Rely on Express req.ip (respects app.set('trust proxy', 1)) so clients cannot spoof X-Forwarded-For
  return (req.ip || req.socket.remoteAddress || 'unknown').slice(0, 64);
}

export function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader || cookieHeader.length > 4096) return out;
  for (const pair of cookieHeader.split(';')) {
    const idx = pair.indexOf('=');
    if (idx <= 0) continue;
    const key = pair.slice(0, idx).trim();
    const val = pair.slice(idx + 1).trim();
    if (key && key !== '__proto__' && key !== 'constructor' && key !== 'prototype') {
      try {
        out[key] = decodeURIComponent(val);
      } catch {
        // Ignore malformed percent-encoded cookie values safely
      }
    }
  }
  return out;
}

export function setSecureSessionCookie(res: Response, token: string, maxAgeSec = 86400): void {
  // Emit HttpOnly; Secure; SameSite=None; Partitioned for cross-site preview iframe compatibility
  const cookieParts = [
    `ca_session=${encodeURIComponent(token)}`,
    'Path=/',
    `Max-Age=${maxAgeSec}`,
    'HttpOnly',
    'Secure',
    'SameSite=None',
    'Partitioned',
  ];
  res.setHeader('Set-Cookie', cookieParts.join('; '));
}

export function clearSessionCookie(res: Response): void {
  const cookieParts = [
    'ca_session=',
    'Path=/',
    'Max-Age=0',
    'HttpOnly',
    'Secure',
    'SameSite=None',
    'Partitioned',
  ];
  res.setHeader('Set-Cookie', cookieParts.join('; '));
}

export function isTrustedHost(rawHost: string | undefined): string | null {
  if (!rawHost || typeof rawHost !== 'string') return null;
  const host = rawHost.trim().toLowerCase();
  // Strict hostname[:port] validation (blocks CR/LF, userinfo @, path injection)
  if (!/^[a-z0-9.-]+(?::\d{1,5})?$/.test(host) || host.includes('..')) {
    return null;
  }

  const env = getEnvConfig();
  if (env.allowedOrigins.length > 0) {
    const allowedHosts = env.allowedOrigins.map((origin) => {
      try {
        return new URL(origin).host.toLowerCase();
      } catch {
        return '';
      }
    });
    return allowedHosts.includes(host) ? host : null;
  }

  // Never trust an arbitrary Host header for redirects in production if no trusted origin is configured
  if (env.isProduction) {
    return null;
  }

  return host === 'localhost:3000' || host === '127.0.0.1:3000' ? host : null;
}

export function isAllowedOrigin(req: Request, originHeader: string | undefined): boolean {
  if (!originHeader) return true;
  let parsedOrigin: URL;
  try {
    parsedOrigin = new URL(originHeader);
  } catch {
    return false;
  }

  if (parsedOrigin.protocol !== 'https:' && parsedOrigin.protocol !== 'http:') {
    return false;
  }

  const env = getEnvConfig();
  if (env.allowedOrigins.includes(parsedOrigin.origin)) {
    return true;
  }

  const forwardedHost = (req.headers['x-forwarded-host'] as string | undefined)
    ?.split(',')[0]
    ?.trim();
  const host = forwardedHost || req.headers.host || '';
  if (host && parsedOrigin.host === host) {
    return true;
  }

  // Allow localhost dev requests only in non-production
  if (
    !env.isProduction &&
    (parsedOrigin.hostname === 'localhost' || parsedOrigin.hostname === '127.0.0.1')
  ) {
    return true;
  }

  return false;
}

export function isAllowedReferer(req: Request): boolean {
  const referer = req.headers.referer;
  if (!referer || typeof referer !== 'string') return true;
  try {
    const parsed = new URL(referer);
    return isAllowedOrigin(req, parsed.origin);
  } catch {
    return false;
  }
}

// Strict allowlists for server-side validation of progress payloads
export const ALLOWED_LAB_IDS = new Set([
  'password',
  'phishing',
  'cipher',
  'firewall',
  'ctf',
  'https',
  'terminal',
  'photo',
  'bugbounty',
  'sha256',
  'stego',
  'twofactor',
  'url',
  'permissions',
  'wifi',
  'qrcode',
  'fakevsreal',
  'story',
  'avatar',
  'backup',
  'cookies',
  'binary',
  'moderator',
  'smarthome',
  'infointox',
]);

export const ALLOWED_BELT_IDS = new Set([
  'blanche',
  'jaune',
  'verte',
  'bleue',
  'noire',
]);

export const ALLOWED_PLATFORM_IDS = new Set([
  'interland',
  'cybersprinters',
  'scratch',
  'codeorg',
  'codecombat',
  'roblox-studio',
  'passe-ton-hack',
  'picoctf',
  'tryhackme',
  'hackthebox',
]);

export const ALLOWED_CHARTER_IDS = new Set([
  'charter-1',
  'charter-2',
  'charter-3',
  'charter-4',
  'charter-5',
  'c1',
  'c2',
  'c3',
  'c4',
  'c5',
]);

export const ALLOWED_HOME_IDS = new Set([
  'home-1',
  'home-2',
  'home-3',
  'home-4',
  'home-5',
  'home-6',
  'home-roblox-pin',
  'home-child-account',
  'home-2fa',
  'home-pseudo',
  'home-bookmarks',
  'home-updates',
]);

export const ALLOWED_CREATION_PLATFORMS = new Set([
  'Scratch',
  'Code.org',
  'CodeCombat',
  'Roblox Studio',
  'Python',
]);

export interface ValidatedCreationEntry {
  id: string;
  platform: string;
  title: string;
  note: string;
  createdAt: string;
}

export interface ValidatedDuelStats {
  gamesPlayed: number;
  childWins: number;
  parentWins: number;
  draws: number;
  bestChildScore: number;
  lastPlayedAt: string;
}

export interface ValidatedSessionLogEntry {
  id: string;
  dateIso: string;
  title: string;
  minutes: number;
}

export interface ValidatedProgressPayload {
  completedMilestones: string[];
  triedPlatforms: string[];
  completedLabs: string[];
  checkedCharterIds: string[];
  checkedHomeIds: string[];
  explorerName: string;
  creations: ValidatedCreationEntry[];
  duelStats: ValidatedDuelStats;
  sessionHistory: ValidatedSessionLogEntry[];
  earnedBelts: string[];
}

export function validateProgressPayload(input: unknown): ValidatedProgressPayload | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const obj = input as Record<string, unknown>;

  const filterAllowlist = (val: unknown, allowlist: Set<string>): string[] => {
    if (!Array.isArray(val)) return [];
    const out: string[] = [];
    for (const item of val) {
      if (typeof item === 'string' && allowlist.has(item) && !out.includes(item)) {
        out.push(item);
      }
    }
    return out;
  };

  const filterMilestones = (val: unknown): string[] => {
    if (!Array.isArray(val)) return [];
    const out: string[] = [];
    for (const item of val) {
      if (
        typeof item === 'string' &&
        /^m[1-4]-[a-z0-9-]{2,32}$/.test(item) &&
        !out.includes(item) &&
        out.length < 30
      ) {
        out.push(item);
      }
    }
    return out;
  };

  const filterCreations = (val: unknown): ValidatedCreationEntry[] => {
    if (!Array.isArray(val)) return [];
    const out: ValidatedCreationEntry[] = [];
    for (const item of val) {
      if (out.length >= 30) break;
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
      const rec = item as Record<string, unknown>;
      const platform = typeof rec.platform === 'string' ? rec.platform : '';
      const title = sanitizeDisplayName(rec.title, 60);
      if (!ALLOWED_CREATION_PLATFORMS.has(platform) || !title) continue;
      const id = sanitizeDisplayName(rec.id, 40) || `cr-${out.length + 1}`;
      const note = sanitizeDisplayName(rec.note, 140) || 'Projet réussi';
      const createdAt = sanitizeDisplayName(rec.createdAt, 24);
      out.push({ id, platform, title, note, createdAt });
    }
    return out;
  };

  const clampInt = (val: unknown, max: number): number => {
    if (typeof val !== 'number' || !Number.isFinite(val)) return 0;
    return Math.max(0, Math.min(max, Math.floor(val)));
  };

  const parseDuelStats = (val: unknown): ValidatedDuelStats => {
    if (!val || typeof val !== 'object' || Array.isArray(val)) {
      return {
        gamesPlayed: 0,
        childWins: 0,
        parentWins: 0,
        draws: 0,
        bestChildScore: 0,
        lastPlayedAt: '',
      };
    }
    const rec = val as Record<string, unknown>;
    return {
      gamesPlayed: clampInt(rec.gamesPlayed, 10000),
      childWins: clampInt(rec.childWins, 10000),
      parentWins: clampInt(rec.parentWins, 10000),
      draws: clampInt(rec.draws, 10000),
      bestChildScore: clampInt(rec.bestChildScore, 10),
      lastPlayedAt: sanitizeDisplayName(rec.lastPlayedAt, 24),
    };
  };

  const filterSessions = (val: unknown): ValidatedSessionLogEntry[] => {
    if (!Array.isArray(val)) return [];
    const out: ValidatedSessionLogEntry[] = [];
    for (const item of val) {
      if (out.length >= 60) break;
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
      const rec = item as Record<string, unknown>;
      const dateIso =
        typeof rec.dateIso === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(rec.dateIso)
          ? rec.dateIso
          : '';
      const title = sanitizeDisplayName(rec.title, 80);
      if (!dateIso || !title) continue;
      const minutes = Math.max(5, Math.min(60, clampInt(rec.minutes, 60) || 15));
      const id = sanitizeDisplayName(rec.id, 40) || `ses-${out.length + 1}`;
      out.push({ id, dateIso, title, minutes });
    }
    return out;
  };

  return {
    completedMilestones: filterMilestones(obj.completedMilestones),
    triedPlatforms: filterAllowlist(obj.triedPlatforms, ALLOWED_PLATFORM_IDS),
    completedLabs: filterAllowlist(obj.completedLabs, ALLOWED_LAB_IDS),
    checkedCharterIds: filterAllowlist(obj.checkedCharterIds, ALLOWED_CHARTER_IDS),
    checkedHomeIds: filterAllowlist(obj.checkedHomeIds, ALLOWED_HOME_IDS),
    explorerName: sanitizeDisplayName(obj.explorerName, 24),
    creations: filterCreations(obj.creations),
    duelStats: parseDuelStats(obj.duelStats),
    sessionHistory: filterSessions(obj.sessionHistory),
    earnedBelts: filterAllowlist(obj.earnedBelts, ALLOWED_BELT_IDS),
  };
}

// Sliding-window rate limiter in memory
interface RateBucket {
  timestamps: number[];
}

export class SlidingWindowRateLimiter {
  private buckets = new Map<string, RateBucket>();
  private readonly maxRequests: number;
  private readonly windowMs: number;

  constructor(maxRequests: number, windowMs: number) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }

  check(key: string): { allowed: boolean; retryAfterSec: number; remaining: number } {
    const now = Date.now();
    const cutoff = now - this.windowMs;
    const bucket = this.buckets.get(key) ?? { timestamps: [] };
    bucket.timestamps = bucket.timestamps.filter((t) => t > cutoff);

    if (bucket.timestamps.length >= this.maxRequests) {
      const oldest = bucket.timestamps[0] ?? now;
      const retryAfterSec = Math.max(1, Math.ceil((oldest + this.windowMs - now) / 1000));
      this.buckets.set(key, bucket);
      return { allowed: false, retryAfterSec, remaining: 0 };
    }

    bucket.timestamps.push(now);
    this.buckets.set(key, bucket);

    // Opportunistic cleanup to prevent unbounded memory growth
    if (this.buckets.size > 5000) {
      for (const [k, b] of this.buckets.entries()) {
        if (b.timestamps.every((t) => t <= cutoff)) {
          this.buckets.delete(k);
        }
      }
    }

    return {
      allowed: true,
      retryAfterSec: 0,
      remaining: Math.max(0, this.maxRequests - bucket.timestamps.length),
    };
  }
}
