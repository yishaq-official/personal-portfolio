import { getPool, rowToExperience } from './_lib/db.js';
import { requireMethod } from './_lib/auth.js';

export default async function handler(req, res) {
  if (!requireMethod(req, res, 'GET')) return;

  try {
    const pool = getPool();
    const { rows } = await pool.query(
      'SELECT id, type, role, company, duration, description FROM experiences ORDER BY id ASC',
    );
    res.status(200).json(rows.map(rowToExperience));
  } catch (err) {
    console.error('GET /api/experience failed:', err.message);
    res.status(500).json({ error: 'Failed to fetch experience.' });
  }
}
