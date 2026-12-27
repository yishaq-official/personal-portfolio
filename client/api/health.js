import { getPool } from './_lib/db.js';
import { requireMethod } from './_lib/auth.js';

export default async function handler(req, res) {
  if (!requireMethod(req, res, 'GET')) return;

  const start = Date.now();
  try {
    const pool = getPool();
    await pool.query('SELECT 1');
    res.status(200).json({
      ok: true,
      database: 'neon-postgres',
      dbLatencyMs: Date.now() - start,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('Health check failed:', err.message);
    res.status(500).json({
      ok: false,
      database: 'neon-postgres',
      error: 'Database connection failed.',
      timestamp: new Date().toISOString(),
    });
  }
}
