import { getPool, rowToProject, rowToExperience, rowToMessage } from '../_lib/db.js';
import { verifyAdmin, requireMethod } from '../_lib/auth.js';

export default async function handler(req, res) {
  if (!requireMethod(req, res, 'GET')) return;
  if (!verifyAdmin(req, res)) return;

  try {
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
  } catch (err) {
    console.error('GET /api/admin/export failed:', err.message);
    res.status(500).json({ error: 'Failed to export backup.' });
  }
}
