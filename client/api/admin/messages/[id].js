import { getPool, toInt } from '../../_lib/db.js';
import { verifyAdmin, requireMethod } from '../../_lib/auth.js';

export default async function handler(req, res) {
  if (!requireMethod(req, res, 'DELETE')) return;
  if (!verifyAdmin(req, res)) return;

  const msgId = toInt(req.query?.id);
  if (!msgId) {
    return res.status(400).json({ error: 'Invalid message ID.' });
  }

  try {
    const pool = getPool();
    const result = await pool.query('DELETE FROM messages WHERE id = $1', [msgId]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Message not found.' });
    }
    res.status(200).json({ success: true });
  } catch (err) {
    console.error(`DELETE /api/admin/messages/${msgId} failed:`, err.message);
    res.status(500).json({ error: 'Failed to delete message.' });
  }
}
