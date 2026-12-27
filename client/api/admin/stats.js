import { getPool } from '../_lib/db.js';
import { verifyAdmin, requireMethod } from '../_lib/auth.js';

export default async function handler(req, res) {
  if (!requireMethod(req, res, 'GET')) return;
  if (!verifyAdmin(req, res)) return;

  try {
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
  } catch (err) {
    console.error('GET /api/admin/stats failed:', err.message);
    res.status(500).json({ error: 'Failed to load database stats.' });
  }
}
