import {
  getPool,
  normalizeImage,
  rowToProject,
  rowToExperience,
  rowToMessage,
  toInt,
  toArray,
  readJsonBody,
} from './_lib/db.js';
import {
  getAdminConfig,
  safeEqual,
  getClientIp,
  isRateLimited,
  recordFailedLogin,
  clearFailedLogins,
  verifyAdmin,
  requireMethod,
} from './_lib/auth.js';

function getPathname(req) {
  const url = new URL(req.url || '/', 'http://localhost');
  const routeParam = req.query?.route ?? url.searchParams.get('route');

  if (Array.isArray(routeParam)) {
    return `/api/${routeParam.join('/').replace(/^\/+|\/+$/g, '')}`;
  }
  if (typeof routeParam === 'string' && routeParam.length > 0) {
    return `/api/${routeParam.replace(/^\/+|\/+$/g, '')}`;
  }

  return url.pathname.replace(/\/+$/, '') || '/';
}

function validateContact({ name, email, message }) {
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
}

async function handleHealth(req, res) {
  if (!requireMethod(req, res, 'GET')) return;
  const start = Date.now();
  const pool = getPool();
  await pool.query('SELECT 1');
  res.status(200).json({
    ok: true,
    database: 'neon-postgres',
    dbLatencyMs: Date.now() - start,
    timestamp: new Date().toISOString(),
  });
}

async function handleGetProjects(req, res) {
  if (!requireMethod(req, res, 'GET')) return;
  const pool = getPool();
  const { rows } = await pool.query(
    'SELECT id, title, category, description, full_description, tags, features, challenges, images, demo_url, source_url FROM projects ORDER BY id ASC',
  );
  res.status(200).json(rows.map(rowToProject));
}

async function handleGetExperience(req, res) {
  if (!requireMethod(req, res, 'GET')) return;
  const pool = getPool();
  const { rows } = await pool.query(
    'SELECT id, type, role, company, duration, description FROM experiences ORDER BY id ASC',
  );
  res.status(200).json(rows.map(rowToExperience));
}

async function handleContact(req, res) {
  if (!requireMethod(req, res, 'POST')) return;
  const body = await readJsonBody(req);
  const errors = validateContact(body);
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors });
  }

  const pool = getPool();
  const { rows } = await pool.query(
    'INSERT INTO messages (name, email, message) VALUES ($1, $2, $3) RETURNING id, name, email, message, created_at',
    [body.name.trim(), body.email.trim(), body.message.trim()],
  );
  res.status(201).json({ success: true, message: rowToMessage(rows[0]) });
}

async function handleLogin(req, res) {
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

async function handleAdminStats(req, res) {
  if (!requireMethod(req, res, 'GET')) return;
  if (!verifyAdmin(req, res)) return;

  const pool = getPool();
  const pingStart = Date.now();
  await pool.query('SELECT 1');
  const dbLatencyMs = Date.now() - pingStart;

  const [countsResult, categoriesResult, latestMessageResult, sizeResult] = await Promise.all([
    pool.query(`
      SELECT
        (SELECT COUNT(*)::int FROM projects) AS projects,
        (SELECT COUNT(*)::int FROM experiences) AS experiences,
        (SELECT COUNT(*)::int FROM messages) AS messages
    `),
    pool.query(
      'SELECT category, COUNT(*)::int AS count FROM projects GROUP BY category ORDER BY count DESC, category ASC',
    ),
    pool.query('SELECT created_at FROM messages ORDER BY created_at DESC, id DESC LIMIT 1'),
    pool.query('SELECT pg_database_size(current_database())::bigint AS size_bytes'),
  ]);

  const mem = process.memoryUsage();
  const counts = countsResult.rows[0] || { projects: 0, experiences: 0, messages: 0 };

  res.status(200).json({
    ok: true,
    timestamp: new Date().toISOString(),
    runtime: 'vercel-serverless',
    nodeVersion: process.version,
    uptimeSeconds: Math.round(process.uptime()),
    dbLatencyMs,
    memoryMb: {
      rss: Math.round((mem.rss / 1024 / 1024) * 10) / 10,
      heapUsed: Math.round((mem.heapUsed / 1024 / 1024) * 10) / 10,
    },
    database: {
      type: 'neon-postgres',
      sizeBytes: Number(sizeResult.rows[0]?.size_bytes || 0),
    },
    counts: {
      projects: Number(counts.projects || 0),
      experiences: Number(counts.experiences || 0),
      messages: Number(counts.messages || 0),
    },
    projectsByCategory: categoriesResult.rows.map((row) => ({
      category: row.category || 'Uncategorized',
      count: Number(row.count || 0),
    })),
    latestMessageAt: latestMessageResult.rows[0]?.created_at
      ? new Date(latestMessageResult.rows[0].created_at).toISOString()
      : null,
  });
}

async function handleAdminExport(req, res) {
  if (!requireMethod(req, res, 'GET')) return;
  if (!verifyAdmin(req, res)) return;

  const pool = getPool();
  const [projectsRes, experiencesRes, messagesRes] = await Promise.all([
    pool.query(
      'SELECT id, title, category, description, full_description, tags, features, challenges, images, demo_url, source_url FROM projects ORDER BY id ASC',
    ),
    pool.query(
      'SELECT id, type, role, company, duration, description FROM experiences ORDER BY id ASC',
    ),
    pool.query(
      'SELECT id, name, email, message, created_at FROM messages ORDER BY created_at DESC, id DESC',
    ),
  ]);

  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename="portfolio-backup-${stamp}.json"`);
  res.status(200).json({
    exportedAt: new Date().toISOString(),
    database: { type: 'neon-postgres' },
    projects: projectsRes.rows.map(rowToProject),
    experiences: experiencesRes.rows.map(rowToExperience),
    messages: messagesRes.rows.map(rowToMessage),
  });
}

async function handleCreateProject(req, res) {
  if (!requireMethod(req, res, 'POST')) return;
  if (!verifyAdmin(req, res)) return;

  const body = await readJsonBody(req);
  const title = (body.title || '').trim();
  const category = (body.category || '').trim();
  const description = (body.description || '').trim();

  if (!title || !category || !description) {
    return res.status(400).json({ error: 'Title, category, and description are required.' });
  }

  const pool = getPool();
  const { rows } = await pool.query(
    `INSERT INTO projects
      (title, category, description, full_description, tags, features, challenges, images, demo_url, source_url)
     VALUES ($1, $2, $3, $4, $5::jsonb, $6::jsonb, $7, $8::jsonb, $9, $10)
     RETURNING id, title, category, description, full_description, tags, features, challenges, images, demo_url, source_url`,
    [
      title,
      category,
      description,
      body.fullDescription || '',
      JSON.stringify(toArray(body.tags)),
      JSON.stringify(toArray(body.features)),
      body.challenges || '',
      JSON.stringify(toArray(body.images).map(normalizeImage)),
      body.demoUrl || '',
      body.sourceUrl || '',
    ],
  );
  res.status(201).json(rowToProject(rows[0]));
}

async function handleProjectById(req, res, rawId) {
  if (!requireMethod(req, res, ['PUT', 'DELETE'])) return;
  if (!verifyAdmin(req, res)) return;

  const projectId = toInt(rawId);
  if (!projectId) {
    return res.status(400).json({ error: 'Invalid project ID.' });
  }

  const pool = getPool();
  if (req.method === 'DELETE') {
    const result = await pool.query('DELETE FROM projects WHERE id = $1', [projectId]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Project not found.' });
    }
    return res.status(200).json({ success: true });
  }

  const body = await readJsonBody(req);
  const existingRes = await pool.query(
    'SELECT id, title, category, description, full_description, tags, features, challenges, images, demo_url, source_url FROM projects WHERE id = $1',
    [projectId],
  );
  if (existingRes.rowCount === 0) {
    return res.status(404).json({ error: 'Project not found.' });
  }

  const current = rowToProject(existingRes.rows[0]);
  const next = {
    title: body.title !== undefined ? String(body.title).trim() : current.title,
    category: body.category !== undefined ? String(body.category).trim() : current.category,
    description: body.description !== undefined ? String(body.description).trim() : current.description,
    fullDescription: body.fullDescription !== undefined ? String(body.fullDescription) : current.fullDescription,
    tags: body.tags !== undefined ? toArray(body.tags) : current.tags,
    features: body.features !== undefined ? toArray(body.features) : current.features,
    challenges: body.challenges !== undefined ? String(body.challenges) : current.challenges,
    images: body.images !== undefined ? toArray(body.images).map(normalizeImage) : current.images,
    demoUrl: body.demoUrl !== undefined ? String(body.demoUrl) : current.demoUrl,
    sourceUrl: body.sourceUrl !== undefined ? String(body.sourceUrl) : current.sourceUrl,
  };

  const { rows } = await pool.query(
    `UPDATE projects
     SET title = $1,
         category = $2,
         description = $3,
         full_description = $4,
         tags = $5::jsonb,
         features = $6::jsonb,
         challenges = $7,
         images = $8::jsonb,
         demo_url = $9,
         source_url = $10,
         updated_at = NOW()
     WHERE id = $11
     RETURNING id, title, category, description, full_description, tags, features, challenges, images, demo_url, source_url`,
    [
      next.title,
      next.category,
      next.description,
      next.fullDescription,
      JSON.stringify(next.tags),
      JSON.stringify(next.features),
      next.challenges,
      JSON.stringify(next.images),
      next.demoUrl,
      next.sourceUrl,
      projectId,
    ],
  );
  res.status(200).json(rowToProject(rows[0]));
}

async function handleCreateExperience(req, res) {
  if (!requireMethod(req, res, 'POST')) return;
  if (!verifyAdmin(req, res)) return;

  const body = await readJsonBody(req);
  const type = body.type === 'education' ? 'education' : 'work';
  const role = (body.role || '').trim();
  const company = (body.company || '').trim();
  const duration = (body.duration || '').trim();

  if (!role || !company || !duration) {
    return res.status(400).json({ error: 'Type, role, company, and duration are required.' });
  }

  const pool = getPool();
  const { rows } = await pool.query(
    `INSERT INTO experiences (type, role, company, duration, description)
     VALUES ($1, $2, $3, $4, $5::jsonb)
     RETURNING id, type, role, company, duration, description`,
    [type, role, company, duration, JSON.stringify(toArray(body.description))],
  );
  res.status(201).json(rowToExperience(rows[0]));
}

async function handleExperienceById(req, res, rawId) {
  if (!requireMethod(req, res, ['PUT', 'DELETE'])) return;
  if (!verifyAdmin(req, res)) return;

  const expId = toInt(rawId);
  if (!expId) {
    return res.status(400).json({ error: 'Invalid experience ID.' });
  }

  const pool = getPool();
  if (req.method === 'DELETE') {
    const result = await pool.query('DELETE FROM experiences WHERE id = $1', [expId]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Experience not found.' });
    }
    return res.status(200).json({ success: true });
  }

  const body = await readJsonBody(req);
  const existingRes = await pool.query(
    'SELECT id, type, role, company, duration, description FROM experiences WHERE id = $1',
    [expId],
  );
  if (existingRes.rowCount === 0) {
    return res.status(404).json({ error: 'Experience not found.' });
  }

  const current = rowToExperience(existingRes.rows[0]);
  const nextType = body.type !== undefined ? (body.type === 'education' ? 'education' : 'work') : current.type;
  const nextRole = body.role !== undefined ? String(body.role).trim() : current.role;
  const nextCompany = body.company !== undefined ? String(body.company).trim() : current.company;
  const nextDuration = body.duration !== undefined ? String(body.duration).trim() : current.duration;
  const nextDescription = body.description !== undefined ? toArray(body.description) : current.description;

  const { rows } = await pool.query(
    `UPDATE experiences
     SET type = $1,
         role = $2,
         company = $3,
         duration = $4,
         description = $5::jsonb,
         updated_at = NOW()
     WHERE id = $6
     RETURNING id, type, role, company, duration, description`,
    [nextType, nextRole, nextCompany, nextDuration, JSON.stringify(nextDescription), expId],
  );
  res.status(200).json(rowToExperience(rows[0]));
}

async function handleGetMessages(req, res) {
  if (!requireMethod(req, res, 'GET')) return;
  if (!verifyAdmin(req, res)) return;

  const pool = getPool();
  const { rows } = await pool.query(
    'SELECT id, name, email, message, created_at FROM messages ORDER BY created_at DESC, id DESC',
  );
  res.status(200).json(rows.map(rowToMessage));
}

async function handleDeleteMessage(req, res, rawId) {
  if (!requireMethod(req, res, 'DELETE')) return;
  if (!verifyAdmin(req, res)) return;

  const msgId = toInt(rawId);
  if (!msgId) {
    return res.status(400).json({ error: 'Invalid message ID.' });
  }

  const pool = getPool();
  const result = await pool.query('DELETE FROM messages WHERE id = $1', [msgId]);
  if (result.rowCount === 0) {
    return res.status(404).json({ error: 'Message not found.' });
  }
  res.status(200).json({ success: true });
}

export default async function handler(req, res) {
  const pathname = getPathname(req);

  try {
    if (pathname === '/api/health') return await handleHealth(req, res);
    if (pathname === '/api/projects') return await handleGetProjects(req, res);
    if (pathname === '/api/experience') return await handleGetExperience(req, res);
    if (pathname === '/api/contact') return await handleContact(req, res);
    if (pathname === '/api/auth/login') return await handleLogin(req, res);
    if (pathname === '/api/admin/stats') return await handleAdminStats(req, res);
    if (pathname === '/api/admin/export') return await handleAdminExport(req, res);
    if (pathname === '/api/admin/projects') return await handleCreateProject(req, res);
    if (pathname === '/api/admin/experience') return await handleCreateExperience(req, res);
    if (pathname === '/api/admin/messages') return await handleGetMessages(req, res);

    const projectMatch = pathname.match(/^\/api\/admin\/projects\/([^/]+)$/);
    if (projectMatch) return await handleProjectById(req, res, projectMatch[1]);

    const expMatch = pathname.match(/^\/api\/admin\/experience\/([^/]+)$/);
    if (expMatch) return await handleExperienceById(req, res, expMatch[1]);

    const msgMatch = pathname.match(/^\/api\/admin\/messages\/([^/]+)$/);
    if (msgMatch) return await handleDeleteMessage(req, res, msgMatch[1]);

    res.status(404).json({ error: `Route not found: ${pathname}` });
  } catch (err) {
    console.error(`${req.method} ${pathname} failed:`, err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
}
