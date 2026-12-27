import {
  getPool,
  readJsonBody,
  rowToProject,
  toInt,
  toArray,
  normalizeImage,
} from '../../_lib/db.js';
import { verifyAdmin, requireMethod } from '../../_lib/auth.js';

export default async function handler(req, res) {
  if (!requireMethod(req, res, ['PUT', 'DELETE'])) return;
  if (!verifyAdmin(req, res)) return;

  const projectId = toInt(req.query?.id);
  if (!projectId) {
    return res.status(400).json({ error: 'Invalid project ID.' });
  }

  try {
    const pool = getPool();

    if (req.method === 'DELETE') {
      const result = await pool.query('DELETE FROM projects WHERE id = $1', [projectId]);
      if (result.rowCount === 0) {
        return res.status(404).json({ error: 'Project not found.' });
      }
      return res.status(200).json({ success: true });
    }

    const body = await readJsonBody(req);
    const existingRes = await pool.query(
      'SELECT id, title, category, description, full_description, tags, features, challenges, images, demo_url, source_url FROM projects WHERE id = $1',
      [projectId],
    );
    if (existingRes.rowCount === 0) {
      return res.status(404).json({ error: 'Project not found.' });
    }

    const current = rowToProject(existingRes.rows[0]);
    const next = {
      title: body.title !== undefined ? String(body.title).trim() : current.title,
      category: body.category !== undefined ? String(body.category).trim() : current.category,
      description: body.description !== undefined ? String(body.description).trim() : current.description,
      fullDescription: body.fullDescription !== undefined ? String(body.fullDescription) : current.fullDescription,
      tags: body.tags !== undefined ? toArray(body.tags) : current.tags,
      features: body.features !== undefined ? toArray(body.features) : current.features,
      challenges: body.challenges !== undefined ? String(body.challenges) : current.challenges,
      images: body.images !== undefined ? toArray(body.images).map(normalizeImage) : current.images,
      demoUrl: body.demoUrl !== undefined ? String(body.demoUrl) : current.demoUrl,
      sourceUrl: body.sourceUrl !== undefined ? String(body.sourceUrl) : current.sourceUrl,
    };

    const { rows } = await pool.query(
      `UPDATE projects
       SET title = $1,
           category = $2,
           description = $3,
           full_description = $4,
           tags = $5::jsonb,
           features = $6::jsonb,
           challenges = $7,
           images = $8::jsonb,
           demo_url = $9,
           source_url = $10,
           updated_at = NOW()
       WHERE id = $11
       RETURNING id, title, category, description, full_description, tags, features, challenges, images, demo_url, source_url`,
      [
        next.title,
        next.category,
        next.description,
        next.fullDescription,
        JSON.stringify(next.tags),
        JSON.stringify(next.features),
        next.challenges,
        JSON.stringify(next.images),
        next.demoUrl,
        next.sourceUrl,
        projectId,
      ],
    );

    res.status(200).json(rowToProject(rows[0]));
  } catch (err) {
    console.error(`${req.method} /api/admin/projects/${projectId} failed:`, err.message);
    res.status(500).json({ error: 'Failed to update project.' });
  }
}
