import 'dotenv/config';
import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import {
  clearSessionCookie,
  DUMMY_PASSWORD_HASH,
  generateOpaqueToken,
  getClientIp,
  getEnvConfig,
  hashPassword,
  isAllowedOrigin,
  isAllowedReferer,
  isTrustedHost,
  parseCookies,
  safeEqualStrings,
  sanitizeDisplayName,
  setSecureSessionCookie,
  sha256Hex,
  SlidingWindowRateLimiter,
  validateEmail,
  validateProgressPayload,
  validateStrongPassword,
  verifyPassword,
} from './security.ts';
import {
  consumePasswordReset,
  countActiveSessions,
  createPasswordReset,
  createSession,
  createUser,
  deleteSession,
  findActiveSession,
  findUserByEmail,
  getDb,
  getRecentAuditLogs,
  getUserProgress,
  hasAdminUser,
  logSecurityEvent,
  saveUserProgress,
  updateUserPassword,
  type DbSession,
  type DbUser,
} from './db.ts';

export type AuthedRequest = Request & {
  authSession?: DbSession & { user: DbUser };
};

export function createApiApp(): Express {
  const env = getEnvConfig();
  getDb();

  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  const authRateLimiter = new SlidingWindowRateLimiter(15, 15 * 60 * 1000);
  const accountLoginLimiter = new SlidingWindowRateLimiter(8, 15 * 60 * 1000);
  const accountResetLimiter = new SlidingWindowRateLimiter(5, 15 * 60 * 1000);
  const apiRateLimiter = new SlidingWindowRateLimiter(120, 60 * 1000);

  // 1. HTTPS enforcement in production (behind reverse proxy, hardened against Host-header open redirects)
  app.use((req: Request, res: Response, next: NextFunction) => {
    const proto = req.headers['x-forwarded-proto'];
    if (env.isProduction && typeof proto === 'string' && proto.split(',')[0].trim() === 'http') {
      const trustedHost = isTrustedHost(req.headers.host);
      if (trustedHost) {
        const safePath = `/${req.originalUrl.replace(/^\/+/, '')}`;
        res.redirect(301, `https://${trustedHost}${safePath}`);
        return;
      }
      logSecurityEvent({
        eventType: 'HOST_HEADER_REJECTED',
        severity: 'high',
        ip: getClientIp(req),
        path: req.originalUrl,
        detail: 'En-tête Host non approuvé rejeté lors de la redirection HTTPS.',
      });
      res.status(400).json({ error: 'En-tête Host invalide.' });
      return;
    }
    next();
  });

  // 2. Security headers on every response (no X-Frame-Options so preview iframe continues working)
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader(
      'Content-Security-Policy',
      [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline'",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com",
        "img-src 'self' data: blob:",
        "connect-src 'self'",
        "worker-src 'self'",
        "manifest-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ].join('; ')
    );
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    next();
  });

  // Never cache sensitive API responses and isolate API resources to same-origin
  app.use('/api', (_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    next();
  });

  // 3. Block exposed sensitive files, dotfiles, source configs & encoded traversal probes
  const BLOCKED_PATH_PATTERNS = [
    /^\/\.env/i,
    /^\/\.git/i,
    /^\/\.gitignore$/i,
    /^\/\.aistudio(\/|$)/i,
    /^\/server(\.ts|\/|$)/i,
    /^\/scripts(\/|$)/i,
    /^\/data(\/|$)/i,
    /^\/src\/data(\/|$)/i,
    /^\/api\/index\.ts$/i,
    /^\/package(-lock)?\.json$/i,
    /^\/bun\.lockb?$/i,
    /^\/tsconfig\.json$/i,
    /^\/vercel\.json$/i,
    /^\/vite\.config\.(ts|js|mjs)$/i,
    /^\/metadata\.json$/i,
    /\.(db|sqlite|sqlite3|bak|sql|pem|key|map)$/i,
  ];

  app.use((req: Request, res: Response, next: NextFunction) => {
    let decodedPath: string;
    try {
      decodedPath = decodeURIComponent(req.path);
    } catch {
      logSecurityEvent({
        eventType: 'MALFORMED_PATH_PROBE',
        severity: 'warn',
        ip: getClientIp(req),
        path: req.path,
        detail: 'Encodage URL malformé bloqué.',
      });
      res.status(400).json({ error: 'Chemin URL invalide.' });
      return;
    }

    const hasTraversal =
      decodedPath.includes('..') ||
      decodedPath.includes('\0') ||
      decodedPath.includes('\\');

    if (hasTraversal || BLOCKED_PATH_PATTERNS.some((pattern) => pattern.test(decodedPath))) {
      logSecurityEvent({
        eventType: 'EXPOSED_FILE_PROBE',
        severity: 'high',
        ip: getClientIp(req),
        path: decodedPath,
        detail: 'Tentative d’accès à un fichier sensible ou traversée de répertoire bloquée.',
      });
      res.status(403).json({ error: 'Accès interdit.' });
      return;
    }
    next();
  });

  // 4. Strict CORS for /api routes (no wildcard *)
  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    const origin = req.headers.origin;
    if (origin) {
      if (!isAllowedOrigin(req, origin)) {
        logSecurityEvent({
          eventType: 'CORS_BLOCKED',
          severity: 'warn',
          ip: getClientIp(req),
          path: req.originalUrl,
          detail: `Origine non autorisée bloquée : ${origin.slice(0, 100)}`,
        });
        res.status(403).json({ error: 'Origine non autorisée par la politique CORS.' });
        return;
      }
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-CSRF-Token, X-Requested-With');
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  // 5. Global API rate limiting + strict JSON body size limit (100 KB max)
  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    const check = apiRateLimiter.check(`api:${getClientIp(req)}`);
    if (!check.allowed) {
      logSecurityEvent({
        eventType: 'RATE_LIMIT_API',
        severity: 'warn',
        ip: getClientIp(req),
        path: req.originalUrl,
        detail: 'Limite globale de requêtes API dépassée.',
      });
      res.setHeader('Retry-After', String(check.retryAfterSec));
      res.status(429).json({ error: 'Trop de requêtes. Réessayez dans un instant.' });
      return;
    }
    next();
  });

  app.use('/api', express.json({ limit: '100kb', strict: true }));

  // Helper to attach authenticated session from HttpOnly cookie
  function attachSession(req: AuthedRequest, _res: Response, next: NextFunction): void {
    const cookies = parseCookies(req.headers.cookie);
    const rawToken = cookies.ca_session;
    if (rawToken) {
      const found = findActiveSession(sha256Hex(rawToken));
      if (found) {
        req.authSession = found;
      }
    }
    next();
  }

  app.use('/api', attachSession);

  // 6. CSRF & Origin protection on all state-changing API routes
  app.use('/api', (req: AuthedRequest, res: Response, next: NextFunction) => {
    const method = req.method.toUpperCase();
    if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
      next();
      return;
    }

    const origin = req.headers.origin;
    if (origin && !isAllowedOrigin(req, origin)) {
      logSecurityEvent({
        eventType: 'CSRF_ORIGIN_MISMATCH',
        severity: 'high',
        ip: getClientIp(req),
        path: req.originalUrl,
        actorEmail: req.authSession?.user.email,
        detail: 'Requête mutante avec origine invalide bloquée.',
      });
      res.status(403).json({ error: 'Requête bloquée par la protection CSRF (origine invalide).' });
      return;
    }

    if (!origin && !isAllowedReferer(req)) {
      logSecurityEvent({
        eventType: 'CSRF_REFERER_MISMATCH',
        severity: 'high',
        ip: getClientIp(req),
        path: req.originalUrl,
        actorEmail: req.authSession?.user.email,
        detail: 'Requête mutante avec Referer externe bloquée.',
      });
      res.status(403).json({ error: 'Requête bloquée par la protection CSRF (Referer invalide).' });
      return;
    }

    if (!origin && !isAllowedReferer(req)) {
      logSecurityEvent({
        eventType: 'CSRF_REFERER_MISMATCH',
        severity: 'high',
        ip: getClientIp(req),
        path: req.originalUrl,
        actorEmail: req.authSession?.user.email,
        detail: 'Requête mutante avec Referer externe bloquée.',
      });
      res.status(403).json({ error: 'Requête bloquée par la protection CSRF (Referer invalide).' });
      return;
    }

    if (!origin && !isAllowedReferer(req)) {
      logSecurityEvent({
        eventType: 'CSRF_REFERER_MISMATCH',
        severity: 'high',
        ip: getClientIp(req),
        path: req.originalUrl,
        actorEmail: req.authSession?.user.email,
        detail: 'Requête mutante avec Referer externe bloquée.',
      });
      res.status(403).json({ error: 'Requête bloquée par la protection CSRF (Referer invalide).' });
      return;
    }

    // Require X-Requested-With on all mutating calls (blocks plain cross-site HTML forms)
    const requestedWith = req.headers['x-requested-with'];
    if (requestedWith !== 'CyberAventure') {
      logSecurityEvent({
        eventType: 'CSRF_HEADER_MISSING',
        severity: 'warn',
        ip: getClientIp(req),
        path: req.originalUrl,
        actorEmail: req.authSession?.user.email,
        detail: 'En-tête anti-CSRF X-Requested-With manquant ou invalide.',
      });
      res.status(403).json({ error: 'Protection CSRF : en-tête de sécurité requis.' });
      return;
    }

    // For authenticated cookie sessions, verify per-session cryptographic CSRF token
    if (req.authSession) {
      const csrfHeader = req.headers['x-csrf-token'];
      if (
        typeof csrfHeader !== 'string' ||
        !safeEqualStrings(csrfHeader, req.authSession.csrf_token)
      ) {
        logSecurityEvent({
          eventType: 'CSRF_TOKEN_INVALID',
          severity: 'high',
          ip: getClientIp(req),
          path: req.originalUrl,
          actorEmail: req.authSession.user.email,
          detail: 'Jeton CSRF de session manquant ou incorrect.',
        });
        res.status(403).json({ error: 'Jeton CSRF invalide. Rechargez la page.' });
        return;
      }
    }

    next();
  });

  function requireAuthRateLimit(req: Request, res: Response, next: NextFunction): void {
    const check = authRateLimiter.check(`auth:${getClientIp(req)}`);
    if (!check.allowed) {
      logSecurityEvent({
        eventType: 'RATE_LIMIT_AUTH',
        severity: 'high',
        ip: getClientIp(req),
        path: req.originalUrl,
        detail: 'Trop de tentatives d’authentification depuis cette adresse IP.',
      });
      res.setHeader('Retry-After', String(check.retryAfterSec));
      res.status(429).json({
        error: `Trop de tentatives. Patientez ${check.retryAfterSec} secondes avant de réessayer.`,
      });
      return;
    }
    next();
  }

  function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
    if (!req.authSession) {
      res.status(401).json({ error: 'Authentification requise.' });
      return;
    }
    next();
  }

  function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
    if (!req.authSession) {
      logSecurityEvent({
        eventType: 'UNAUTHENTICATED_ADMIN_ACCESS',
        severity: 'high',
        ip: getClientIp(req),
        path: req.originalUrl,
        detail: 'Tentative d’accès non authentifié à une route admin.',
      });
      res.status(401).json({ error: 'Authentification administrateur requise.' });
      return;
    }
    if (req.authSession.user.role !== 'admin') {
      logSecurityEvent({
        eventType: 'UNAUTHORIZED_ADMIN_ACCESS',
        severity: 'high',
        ip: getClientIp(req),
        path: req.originalUrl,
        actorEmail: req.authSession.user.email,
        detail: 'Un compte parent standard a tenté d’accéder à une route admin.',
      });
      res.status(403).json({ error: 'Accès réservé au compte parent administrateur.' });
      return;
    }
    next();
  }

  function issueUserSession(req: Request, res: Response, user: DbUser): { csrfToken: string } {
    // Rotate session on login/register/setup to prevent session fixation
    const existingCookies = parseCookies(req.headers.cookie);
    if (existingCookies.ca_session) {
      deleteSession(sha256Hex(existingCookies.ca_session));
    }
    const rawToken = generateOpaqueToken(32);
    const csrfToken = generateOpaqueToken(24);
    createSession(sha256Hex(rawToken), user.id, csrfToken);
    setSecureSessionCookie(res, rawToken, 86400);
    return { csrfToken };
  }

  // --- AUTH ROUTES ---

  app.get('/api/auth/status', (req: AuthedRequest, res: Response) => {
    const adminConfigured = Boolean(env.adminPasscode) || hasAdminUser();
    if (!req.authSession) {
      res.json({
        authenticated: false,
        user: null,
        csrfToken: null,
        adminClaimRequired: !adminConfigured,
      });
      return;
    }
    res.json({
      authenticated: true,
      user: {
        email: req.authSession.user.email,
        role: req.authSession.user.role,
        displayName: req.authSession.user.display_name,
      },
      csrfToken: req.authSession.csrf_token,
      adminClaimRequired: false,
    });
  });

  // One-time first-run Admin setup (locked immediately once claimed OR if ADMIN_PASSCODE env is set)
  app.post('/api/auth/setup-admin', requireAuthRateLimit, (req: Request, res: Response) => {
    if (env.adminPasscode || hasAdminUser()) {
      logSecurityEvent({
        eventType: 'ADMIN_SETUP_LOCKED',
        severity: 'warn',
        ip: getClientIp(req),
        path: req.originalUrl,
        detail: 'Tentative de réinitialisation du premier compte admin déjà verrouillé.',
      });
      res.status(403).json({ error: 'Le compte administrateur est déjà configuré et verrouillé.' });
      return;
    }

    const email = validateEmail(req.body?.email);
    if (!email) {
      res.status(400).json({ error: 'Adresse e-mail parent invalide.' });
      return;
    }
    const pwdCheck = validateStrongPassword(req.body?.password);
    if (!pwdCheck.ok) {
      res.status(400).json({ error: pwdCheck.error });
      return;
    }
    const displayName = sanitizeDisplayName(req.body?.displayName, 24) || 'Parent Admin';

    if (findUserByEmail(email)) {
      res.status(409).json({ error: 'Cet e-mail est déjà enregistré.' });
      return;
    }

    const user = createUser(email, hashPassword(req.body.password), 'admin', displayName);
    const { csrfToken } = issueUserSession(req, res, user);

    logSecurityEvent({
      eventType: 'ADMIN_CLAIMED',
      severity: 'info',
      ip: getClientIp(req),
      path: req.originalUrl,
      actorEmail: user.email,
      detail: 'Premier compte Parent Administrateur initialisé avec succès.',
    });

    res.status(201).json({
      user: { email: user.email, role: user.role, displayName: user.display_name },
      csrfToken,
    });
  });

  // Self-registration ALWAYS assigns least-privilege 'parent' role (never trusts client role)
  app.post('/api/auth/register', requireAuthRateLimit, (req: Request, res: Response) => {
    const email = validateEmail(req.body?.email);
    if (!email) {
      res.status(400).json({ error: 'Adresse e-mail invalide.' });
      return;
    }

    const resetAccountCheck = accountResetLimiter.check(`reset-acct:${email}`);
    if (!resetAccountCheck.allowed) {
      logSecurityEvent({
        eventType: 'RATE_LIMIT_ACCOUNT_RESET',
        severity: 'warn',
        ip: getClientIp(req),
        path: req.originalUrl,
        actorEmail: email,
        detail: 'Trop de demandes de réinitialisation pour ce compte.',
      });
      res.setHeader('Retry-After', String(resetAccountCheck.retryAfterSec));
      res.status(429).json({
        error: `Trop de demandes de réinitialisation. Patientez ${resetAccountCheck.retryAfterSec} secondes.`,
      });
      return;
    }

    const resetAccountCheck = accountResetLimiter.check(`reset-acct:${email}`);
    if (!resetAccountCheck.allowed) {
      logSecurityEvent({
        eventType: 'RATE_LIMIT_ACCOUNT_RESET',
        severity: 'warn',
        ip: getClientIp(req),
        path: req.originalUrl,
        actorEmail: email,
        detail: 'Trop de demandes de réinitialisation pour ce compte.',
      });
      res.setHeader('Retry-After', String(resetAccountCheck.retryAfterSec));
      res.status(429).json({
        error: `Trop de demandes de réinitialisation. Patientez ${resetAccountCheck.retryAfterSec} secondes.`,
      });
      return;
    }
    const pwdCheck = validateStrongPassword(req.body?.password);
    if (!pwdCheck.ok) {
      res.status(400).json({ error: pwdCheck.error });
      return;
    }
    const displayName = sanitizeDisplayName(req.body?.displayName, 24) || 'Parent';

    if (findUserByEmail(email)) {
      res.status(409).json({ error: 'Impossible de créer ce compte avec cet e-mail.' });
      return;
    }

    const user = createUser(email, hashPassword(req.body.password), 'parent', displayName);
    const { csrfToken } = issueUserSession(req, res, user);

    logSecurityEvent({
      eventType: 'USER_REGISTERED',
      severity: 'info',
      ip: getClientIp(req),
      path: req.originalUrl,
      actorEmail: user.email,
      detail: 'Nouveau compte parent créé.',
    });

    res.status(201).json({
      user: { email: user.email, role: user.role, displayName: user.display_name },
      csrfToken,
    });
  });

  app.post('/api/auth/login', requireAuthRateLimit, (req: Request, res: Response) => {
    const email = validateEmail(req.body?.email);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!email || !password || password.length > 128) {
      res.status(400).json({ error: 'E-mail et mot de passe requis.' });
      return;
    }

    // Per-account rate limit prevents distributed brute-force targeting a single parent email
    const accountCheck = accountLoginLimiter.check(`login-acct:${email}`);
    if (!accountCheck.allowed) {
      logSecurityEvent({
        eventType: 'RATE_LIMIT_ACCOUNT_LOGIN',
        severity: 'high',
        ip: getClientIp(req),
        path: req.originalUrl,
        actorEmail: email,
        detail: 'Trop d’échecs de connexion ciblant ce compte parent.',
      });
      res.setHeader('Retry-After', String(accountCheck.retryAfterSec));
      res.status(429).json({
        error: `Compte temporairement protégé. Réessayez dans ${accountCheck.retryAfterSec} secondes.`,
      });
      return;
    }

    let user = findUserByEmail(email);

    // If ADMIN_PASSCODE env var is configured, it overrides any fallback hash for the admin account
    const matchesEnvAdmin =
      Boolean(env.adminPasscode) && safeEqualStrings(password, env.adminPasscode);

    if (matchesEnvAdmin && (!user || user.role === 'admin')) {
      if (!user && !hasAdminUser()) {
        user = createUser(email, hashPassword(password), 'admin', 'Parent Admin');
      } else if (!user) {
        verifyPassword(password, DUMMY_PASSWORD_HASH);
        logSecurityEvent({
          eventType: 'LOGIN_FAILED',
          severity: 'warn',
          ip: getClientIp(req),
          path: req.originalUrl,
          actorEmail: email,
          detail: 'Échec de connexion administrateur (e-mail inconnu).',
        });
        res.status(401).json({ error: 'Identifiants incorrects.' });
        return;
      }
    } else {
      // Equalize scrypt verification time even when the email does not exist
      const validPassword = user
        ? verifyPassword(password, user.password_hash)
        : (verifyPassword(password, DUMMY_PASSWORD_HASH), false);

      if (!user || !validPassword) {
        logSecurityEvent({
          eventType: 'LOGIN_FAILED',
          severity: 'warn',
          ip: getClientIp(req),
          path: req.originalUrl,
          actorEmail: email,
          detail: 'Échec de connexion (identifiants invalides).',
        });
        res.status(401).json({ error: 'Identifiants incorrects.' });
        return;
      }
    }

    const { csrfToken } = issueUserSession(req, res, user);
    logSecurityEvent({
      eventType: 'LOGIN_SUCCESS',
      severity: 'info',
      ip: getClientIp(req),
      path: req.originalUrl,
      actorEmail: user.email,
      detail: `Connexion réussie (${user.role}).`,
    });

    res.json({
      user: { email: user.email, role: user.role, displayName: user.display_name },
      csrfToken,
    });
  });

  app.post('/api/auth/logout', (req: AuthedRequest, res: Response) => {
    const cookies = parseCookies(req.headers.cookie);
    if (cookies.ca_session) {
      deleteSession(sha256Hex(cookies.ca_session));
    }
    clearSessionCookie(res);
    res.json({ ok: true });
  });

  // Expiring single-use password reset token (15 minutes TTL)
  app.post('/api/auth/request-reset', requireAuthRateLimit, (req: AuthedRequest, res: Response) => {
    const email = validateEmail(req.body?.email);
    if (!email) {
      res.status(400).json({ error: 'Adresse e-mail invalide.' });
      return;
    }

    const resetAccountCheck = accountResetLimiter.check(`reset-acct:${email}`);
    if (!resetAccountCheck.allowed) {
      logSecurityEvent({
        eventType: 'RATE_LIMIT_ACCOUNT_RESET',
        severity: 'warn',
        ip: getClientIp(req),
        path: req.originalUrl,
        actorEmail: email,
        detail: 'Trop de demandes de réinitialisation pour ce compte.',
      });
      res.setHeader('Retry-After', String(resetAccountCheck.retryAfterSec));
      res.status(429).json({
        error: `Trop de demandes de réinitialisation. Patientez ${resetAccountCheck.retryAfterSec} secondes.`,
      });
      return;
    }

    const user = findUserByEmail(email);
    if (user) {
      const rawResetToken = generateOpaqueToken(32);
      const expiresAt = createPasswordReset(sha256Hex(rawResetToken), user.id, 15 * 60 * 1000);

      logSecurityEvent({
        eventType: 'PASSWORD_RESET_REQUESTED',
        severity: 'info',
        ip: getClientIp(req),
        path: req.originalUrl,
        actorEmail: user.email,
        detail: 'Lien de réinitialisation temporaire généré (expiration 15 minutes).',
      });

      // Only return the preview token to the already-authenticated owner in non-production preview
      const isAuthenticatedSelf =
        !env.isProduction && req.authSession && req.authSession.user.id === user.id;

      res.json({
        ok: true,
        message:
          'Si un compte correspond à cet e-mail, un jeton temporaire valable 15 minutes a été généré.',
        expiresInMinutes: 15,
        ...(isAuthenticatedSelf ? { previewResetToken: rawResetToken, expiresAt } : {}),
      });
      return;
    }

    // Constant generic response to prevent account enumeration
    res.json({
      ok: true,
      message:
        'Si un compte correspond à cet e-mail, un jeton temporaire valable 15 minutes a été généré.',
      expiresInMinutes: 15,
    });
  });

  app.post('/api/auth/reset-password', requireAuthRateLimit, (req: Request, res: Response) => {
    const token = typeof req.body?.token === 'string' ? req.body.token.trim() : '';
    if (token.length < 16 || token.length > 128) {
      res.status(400).json({ error: 'Jeton de réinitialisation invalide ou expiré.' });
      return;
    }
    const pwdCheck = validateStrongPassword(req.body?.newPassword);
    if (!pwdCheck.ok) {
      res.status(400).json({ error: pwdCheck.error });
      return;
    }

    const consumed = consumePasswordReset(sha256Hex(token));
    if (!consumed.ok) {
      logSecurityEvent({
        eventType: 'PASSWORD_RESET_REJECTED',
        severity: 'warn',
        ip: getClientIp(req),
        path: req.originalUrl,
        detail: `Tentative de réinitialisation rejetée (${consumed.reason}).`,
      });
      res.status(400).json({
        error:
          consumed.reason === 'expired'
            ? 'Ce lien de réinitialisation a expiré (limite de 15 minutes).'
            : 'Jeton de réinitialisation invalide ou déjà utilisé.',
      });
      return;
    }

    updateUserPassword(consumed.userId, hashPassword(req.body.newPassword));
    clearSessionCookie(res);

    logSecurityEvent({
      eventType: 'PASSWORD_RESET_COMPLETED',
      severity: 'info',
      ip: getClientIp(req),
      path: req.originalUrl,
      detail: 'Mot de passe mis à jour et anciennes sessions révoquées.',
    });

    res.json({ ok: true, message: 'Mot de passe mis à jour. Reconnectez-vous.' });
  });

  // --- PROTECTED PROGRESS ROUTES (Server-side form/schema validation) ---

  app.get('/api/progress', requireAuth, (req: AuthedRequest, res: Response) => {
    const raw = getUserProgress(req.authSession!.user.id);
    if (!raw) {
      res.json({ progress: null });
      return;
    }
    try {
      res.json({ progress: JSON.parse(raw) });
    } catch {
      res.json({ progress: null });
    }
  });

  app.put('/api/progress', requireAuth, (req: AuthedRequest, res: Response) => {
    const validated = validateProgressPayload(req.body?.progress);
    if (!validated) {
      res.status(400).json({ error: 'Format de progression invalide.' });
      return;
    }
    saveUserProgress(req.authSession!.user.id, JSON.stringify(validated));
    res.json({ ok: true, progress: validated });
  });

  // --- LOCKED ADMIN ROUTES ---

  app.get('/api/admin/audit-logs', requireAdmin, (_req: AuthedRequest, res: Response) => {
    const logs = getRecentAuditLogs(40);
    res.json({
      logs,
      summary: {
        activeSessions: countActiveSessions(),
        environment: env.nodeEnv,
        httpsRedirectActive: env.isProduction,
        strictCorsActive: true,
        csrfProtectionActive: true,
      },
    });
  });

  // JSON 404 for unknown /api routes
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'Route API introuvable.' });
  });

  // Centralized error handler (never exposes stack traces or debug details in production)
  app.use((err: Error & { type?: string }, req: Request, res: Response, _next: NextFunction) => {
    if (err.type === 'entity.too.large') {
      logSecurityEvent({
        eventType: 'PAYLOAD_TOO_LARGE',
        severity: 'warn',
        ip: getClientIp(req),
        path: req.originalUrl,
        detail: 'Envoi de données supérieur à la limite de 100 Ko bloqué.',
      });
      res.status(413).json({ error: 'Fichier ou formulaire trop volumineux (max 100 Ko).' });
      return;
    }

    if (err.type === 'entity.parse.failed') {
      logSecurityEvent({
        eventType: 'MALFORMED_JSON',
        severity: 'warn',
        ip: getClientIp(req),
        path: req.originalUrl,
        detail: 'Corps JSON malformé rejeté.',
      });
      res.status(400).json({ error: 'Format JSON invalide.' });
      return;
    }

    logSecurityEvent({
      eventType: 'SERVER_ERROR',
      severity: 'warn',
      ip: getClientIp(req),
      path: req.originalUrl,
      detail: 'Erreur interne interceptée sans exposition de trace.',
    });

    res.status(500).json({ error: 'Une erreur interne est survenue.' });
  });

  return app;
}
