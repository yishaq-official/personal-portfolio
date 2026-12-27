import { getPool, rowToProject } from './_lib/db.js';
import { requireMethod } from './_lib/auth.js';

export default async function handler(req, res) {
  if (!requireMethod(req, res, 'GET')) return;

  try {
    const pool = getPool();
    const { rows } = await pool.query(
      'SELECT id, title, category, description, full_description, tags, features, challenges, images, demo_url, source_url FROM projects ORDER BY id ASC',
    );
    res.status(200).json(rows.map(rowToProject));
  } catch (err) {
    console.error('GET /api/projects failed:', err.message);
    res.status(500).json({ error: 'Failed to fetch projects.' });
  }
}
