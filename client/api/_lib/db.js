import { Pool } from 'pg';
import { attachDatabasePool } from '@vercel/functions';

let pool;

export function getPool() {
  if (!pool) {
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL environment variable is not set.');
    }

    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 5,
      idleTimeoutMillis: 30000,
    });

    attachDatabasePool(pool);
  }

  return pool;
}

export function normalizeImage(image, index) {
  if (typeof image === 'string') {
    return { title: `Screenshot ${index + 1}`, src: image, gradient: '' };
  }
  return {
    title: image?.title || `Screenshot ${index + 1}`,
    src: image?.src || image?.url || '',
    gradient: image?.gradient || '',
  };
}

export function rowToProject(row) {
  return {
    id: Number(row.id),
    title: row.title || '',
    category: row.category || '',
    description: row.description || '',
    fullDescription: row.full_description || '',
    tags: Array.isArray(row.tags) ? row.tags : [],
    features: Array.isArray(row.features) ? row.features : [],
    challenges: row.challenges || '',
    images: Array.isArray(row.images) ? row.images.map(normalizeImage) : [],
    demoUrl: row.demo_url || '',
    sourceUrl: row.source_url || '',
  };
}

export function rowToExperience(row) {
  return {
    id: Number(row.id),
    type: row.type || 'work',
    role: row.role || '',
    company: row.company || '',
    duration: row.duration || '',
    description: Array.isArray(row.description) ? row.description : [],
  };
}

export function rowToMessage(row) {
  return {
    id: Number(row.id),
    _id: String(row.id),
    name: row.name || '',
    email: row.email || '',
    message: row.message || '',
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
  };
}

export function toInt(value) {
  const parsed = Number.parseInt(String(value), 10);
  return Number.isNaN(parsed) || parsed <= 0 ? null : parsed;
}

export async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}

export function toArray(value) {
  return Array.isArray(value) ? value : [];
}
