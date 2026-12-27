import { getPool, readJsonBody, rowToExperience, toInt, toArray } from '../../_lib/db.js';
import { verifyAdmin, requireMethod } from '../../_lib/auth.js';

export default async function handler(req, res) {
  if (!requireMethod(req, res, ['PUT', 'DELETE'])) return;
  if (!verifyAdmin(req, res)) return;

  const expId = toInt(req.query?.id);
  if (!expId) {
    return res.status(400).json({ error: 'Invalid experience ID.' });
  }

  try {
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
  } catch (err) {
    console.error(`${req.method} /api/admin/experience/${expId} failed:`, err.message);
    res.status(500).json({ error: 'Failed to update experience entry.' });
  }
}
