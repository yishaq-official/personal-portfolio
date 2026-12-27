import { getPool, readJsonBody, rowToExperience, toArray } from '../../_lib/db.js';
import { verifyAdmin, requireMethod } from '../../_lib/auth.js';

export default async function handler(req, res) {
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

  try {
    const pool = getPool();
    const { rows } = await pool.query(
      `INSERT INTO experiences (type, role, company, duration, description)
       VALUES ($1, $2, $3, $4, $5::jsonb)
       RETURNING id, type, role, company, duration, description`,
      [type, role, company, duration, JSON.stringify(toArray(body.description))],
    );
    res.status(201).json(rowToExperience(rows[0]));
  } catch (err) {
    console.error('POST /api/admin/experience failed:', err.message);
    res.status(500).json({ error: 'Failed to create experience entry.' });
  }
}
