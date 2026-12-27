import { getPool, readJsonBody, rowToProject, toArray, normalizeImage } from '../../_lib/db.js';
import { verifyAdmin, requireMethod } from '../../_lib/auth.js';

export default async function handler(req, res) {
  if (!requireMethod(req, res, 'POST')) return;
  if (!verifyAdmin(req, res)) return;

  const body = await readJsonBody(req);
  const title = (body.title || '').trim();
  const category = (body.category || '').trim();
  const description = (body.description || '').trim();

  if (!title || !category || !description) {
    return res.status(400).json({ error: 'Title, category, and description are required.' });
  }

  try {
    const pool = getPool();
    const { rows } = await pool.query(
      `INSERT INTO projects
        (title, category, description, full_description, tags, features, challenges, images, demo_url, source_url)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6::jsonb, $7, $8::jsonb, $9, $10)
       RETURNING id, title, category, description, full_description, tags, features, challenges, images, demo_url, source_url`,
      [
        title,
        category,
        description,
        body.fullDescription || '',
        JSON.stringify(toArray(body.tags)),
        JSON.stringify(toArray(body.features)),
        body.challenges || '',
        JSON.stringify(toArray(body.images).map(normalizeImage)),
        body.demoUrl || '',
        body.sourceUrl || '',
      ],
    );

    res.status(201).json(rowToProject(rows[0]));
  } catch (err) {
    console.error('POST /api/admin/projects failed:', err.message);
    res.status(500).json({ error: 'Failed to create project.' });
  }
}
