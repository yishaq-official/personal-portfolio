import crypto from 'crypto';

export function getAdminConfig() {
  const password = process.env.ADMIN_PASSWORD || '';
  const token = process.env.ADMIN_TOKEN || '';
  return {
    password,
    token,
    configured: Boolean(password && token),
  };
}

export function safeEqual(input, secret) {
  if (typeof input !== 'string' || typeof secret !== 'string' || !secret) {
    return false;
  }
  const digestA = crypto.createHash('sha256').update(input).digest();
  const digestB = crypto.createHash('sha256').update(secret).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 10;
const loginAttempts = new Map();

export function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export function isRateLimited(ip) {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now - entry.windowStart > LOGIN_WINDOW_MS) {
    return false;
  }
  return entry.count >= LOGIN_MAX_ATTEMPTS;
}

export function recordFailedLogin(ip) {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now - entry.windowStart > LOGIN_WINDOW_MS) {
    loginAttempts.set(ip, { count: 1, windowStart: now });
    return;
  }
  loginAttempts.set(ip, { count: entry.count + 1, windowStart: entry.windowStart });
}

export function clearFailedLogins(ip) {
  loginAttempts.delete(ip);
}

export function verifyAdmin(req, res) {
  const { token, configured } = getAdminConfig();

  if (!configured) {
    res.status(503).json({
      error: 'Admin endpoints are disabled until ADMIN_PASSWORD and ADMIN_TOKEN are configured.',
    });
    return false;
  }

  const authHeader = req.headers.authorization || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/);

  if (match && safeEqual(match[1], token)) {
    return true;
  }

  res.status(403).json({ error: 'Access denied. Invalid credentials.' });
  return false;
}

export function requireMethod(req, res, methods) {
  const allowed = Array.isArray(methods) ? methods : [methods];
  if (!allowed.includes(req.method)) {
    res.setHeader('Allow', allowed.join(', '));
    res.status(405).json({ error: `Method ${req.method} not allowed.` });
    return false;
  }
  return true;
}
