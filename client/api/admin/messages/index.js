import { getPool, rowToMessage } from '../../_lib/db.js';
import { verifyAdmin, requireMethod } from '../../_lib/auth.js';

export default async function handler(req, res) {
  if (!requireMethod(req, res, 'GET')) return;
  if (!verifyAdmin(req, res)) return;

  try {
    const pool = getPool();
    const { rows } = await pool.query(
      'SELECT id, name, email, message, created_at FROM messages ORDER BY created_at DESC, id DESC',
    );
    res.status(200).json(rows.map(rowToMessage));
  } catch (err) {
    console.error('GET /api/admin/messages failed:', err.message);
    res.status(500).json({ error: 'Failed to fetch messages.' });
  }
}
