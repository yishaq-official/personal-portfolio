const crypto = require('crypto');
const express = require('express');
const cors = require('cors');
const {
  listProjects,
  createProject,
  updateProject,
  deleteProject,
  listExperiences,
  createExperience,
  updateExperience,
  deleteExperience,
  createMessage,
  listMessages,
  deleteMessage,
  exportAllData,
  getStats
} = require('./models');

const app = express();
const PORT = process.env.PORT || 5000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || '';
const adminConfigured = Boolean(ADMIN_PASSWORD && ADMIN_TOKEN);

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: '25mb' }));

// Constant-time string comparison using SHA-256 digests so lengths always match
const safeEqual = (input, secret) => {
  if (typeof input !== 'string' || typeof secret !== 'string' || !secret) {
    return false;
  }
  const digestA = crypto.createHash('sha256').update(input).digest();
  const digestB = crypto.createHash('sha256').update(secret).digest();
  return crypto.timingSafeEqual(digestA, digestB);
};

// Lightweight in-memory login rate limiter (10 failed attempts / 15 min / IP)
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 10;
const loginAttempts = new Map();

const getRateLimitState = (ip) => {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now - entry.windowStart > LOGIN_WINDOW_MS) {
    return { count: 0, windowStart: now };
  }
  return entry;
};

const verifyAdmin = (req, res, next) => {
  if (!adminConfigured) {
    return res.status(503).json({
      error: 'Admin endpoints are disabled until ADMIN_PASSWORD and ADMIN_TOKEN are configured.'
    });
  }

  const authHeader = req.headers.authorization || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/);
  if (match && safeEqual(match[1], ADMIN_TOKEN)) {
    return next();
  }

  res.status(403).json({ error: 'Access denied. Invalid credentials.' });
};

const toInt = (value) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? null : parsed;
};

const validateContact = ({ name, email, message }) => {
  const errors = {};

  if (!name || name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters';
  }
  if (!email || !/\S+@\S+\.\S+/.test(email)) {
    errors.email = 'Please provide a valid email address';
  }
  if (!message || message.trim().length < 10) {
    errors.message = 'Message must be at least 10 characters';
  }

  return errors;
};

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    database: 'sqlite',
    timestamp: new Date().toISOString()
  });
});

app.get('/api/projects', (req, res) => {
  res.json(listProjects());
});

app.get('/api/experience', (req, res) => {
  res.json(listExperiences());
});

app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body;
  const errors = validateContact({ name, email, message });

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors });
  }

  const saved = createMessage({
    name: name.trim(),
    email: email.trim(),
    message: message.trim()
  });

  res.status(201).json({ success: true, message: saved });
});

app.post('/api/auth/login', (req, res) => {
  if (!adminConfigured) {
    return res.status(503).json({
      error: 'Admin authentication is disabled until ADMIN_PASSWORD and ADMIN_TOKEN are configured.'
    });
  }

  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  const state = getRateLimitState(ip);

  if (state.count >= LOGIN_MAX_ATTEMPTS) {
    return res.status(429).json({
      error: 'Too many failed login attempts. Please try again later.'
    });
  }

  const { password } = req.body || {};

  if (safeEqual(password, ADMIN_PASSWORD)) {
    loginAttempts.delete(ip);
    return res.json({ token: ADMIN_TOKEN });
  }

  loginAttempts.set(ip, {
    count: state.count + 1,
    windowStart: state.windowStart
  });

  res.status(401).json({ error: 'Invalid administrator password' });
});

app.get('/api/admin/stats', verifyAdmin, (req, res) => {
  const mem = process.memoryUsage();
  res.json({
    ok: true,
    timestamp: new Date().toISOString(),
    nodeVersion: process.version,
    uptimeSeconds: Math.round(process.uptime()),
    memoryMb: {
      rss: Math.round((mem.rss / 1024 / 1024) * 10) / 10,
      heapUsed: Math.round((mem.heapUsed / 1024 / 1024) * 10) / 10
    },
    ...getStats()
  });
});

app.get('/api/admin/export', verifyAdmin, (req, res) => {
  const backup = exportAllData();
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');

  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename="portfolio-backup-${stamp}.json"`);
  res.json(backup);
});

app.post('/api/admin/projects', verifyAdmin, (req, res) => {
  const { title, category, description } = req.body;

  if (!title || !category || !description) {
    return res.status(400).json({ error: 'Title, category, and description are required.' });
  }

  const newProject = createProject(req.body);
  res.status(201).json(newProject);
});

app.put('/api/admin/projects/:id', verifyAdmin, (req, res) => {
  const projectId = toInt(req.params.id);
  if (!projectId) return res.status(400).json({ error: 'Invalid project ID.' });

  const updated = updateProject(projectId, req.body);
  if (!updated) return res.status(404).json({ error: 'Project not found' });

  res.json(updated);
});

app.delete('/api/admin/projects/:id', verifyAdmin, (req, res) => {
  const projectId = toInt(req.params.id);
  if (!projectId) return res.status(400).json({ error: 'Invalid project ID.' });

  if (!deleteProject(projectId)) {
    return res.status(404).json({ error: 'Project not found' });
  }

  res.json({ success: true });
});

app.post('/api/admin/experience', verifyAdmin, (req, res) => {
  const { type, role, company, duration } = req.body;

  if (!type || !role || !company || !duration) {
    return res.status(400).json({ error: 'Type, role, company, and duration are required.' });
  }

  const newExperience = createExperience(req.body);
  res.status(201).json(newExperience);
});

app.put('/api/admin/experience/:id', verifyAdmin, (req, res) => {
  const expId = toInt(req.params.id);
  if (!expId) return res.status(400).json({ error: 'Invalid experience ID.' });

  const updated = updateExperience(expId, req.body);
  if (!updated) return res.status(404).json({ error: 'Experience not found' });

  res.json(updated);
});

app.delete('/api/admin/experience/:id', verifyAdmin, (req, res) => {
  const expId = toInt(req.params.id);
  if (!expId) return res.status(400).json({ error: 'Invalid experience ID.' });

  if (!deleteExperience(expId)) {
    return res.status(404).json({ error: 'Experience not found' });
  }

  res.json({ success: true });
});

app.get('/api/admin/messages', verifyAdmin, (req, res) => {
  res.json(listMessages());
});

app.delete('/api/admin/messages/:id', verifyAdmin, (req, res) => {
  const msgId = toInt(req.params.id);
  if (!msgId) return res.status(400).json({ error: 'Invalid message ID.' });

  if (!deleteMessage(msgId)) {
    return res.status(404).json({ error: 'Message not found' });
  }

  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`Backend Server listening at http://localhost:${PORT}`);
  if (!adminConfigured) {
    console.warn('Warning: ADMIN_PASSWORD or ADMIN_TOKEN not set — admin endpoints are disabled.');
  }
});
