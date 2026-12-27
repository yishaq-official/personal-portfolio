import { getPool, readJsonBody, rowToMessage } from './_lib/db.js';
import { requireMethod } from './_lib/auth.js';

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

export default async function handler(req, res) {
  if (!requireMethod(req, res, 'POST')) return;

  const body = await readJsonBody(req);
  const errors = validateContact(body);

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors });
  }

  try {
    const pool = getPool();
    const { rows } = await pool.query(
      'INSERT INTO messages (name, email, message) VALUES ($1, $2, $3) RETURNING id, name, email, message, created_at',
      [body.name.trim(), body.email.trim(), body.message.trim()],
    );
    res.status(201).json({ success: true, message: rowToMessage(rows[0]) });
  } catch (err) {
    console.error('POST /api/contact failed:', err.message);
    res.status(500).json({ error: 'Failed to save message.' });
  }
}
