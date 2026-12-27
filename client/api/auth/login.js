import { readJsonBody } from './_lib/db.js';
import {
  getAdminConfig,
  safeEqual,
  getClientIp,
  isRateLimited,
  recordFailedLogin,
  clearFailedLogins,
  requireMethod,
} from './_lib/auth.js';

export default async function handler(req, res) {
  if (!requireMethod(req, res, 'POST')) return;

  const { password, token, configured } = getAdminConfig();
  if (!configured) {
    return res.status(503).json({
      error: 'Admin authentication is disabled until ADMIN_PASSWORD and ADMIN_TOKEN are configured.',
    });
  }

  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    return res.status(429).json({
      error: 'Too many failed login attempts. Please try again later.',
    });
  }

  const body = await readJsonBody(req);
  if (safeEqual(body?.password, password)) {
    clearFailedLogins(ip);
    return res.status(200).json({ token });
  }

  recordFailedLogin(ip);
  return res.status(401).json({ error: 'Invalid administrator password' });
}
