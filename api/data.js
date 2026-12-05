import { neon } from '@neondatabase/serverless';
import { createHash, timingSafeEqual } from 'node:crypto';

const DB_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL;
const KEEP_HISTORY = 300;

let ready;
function db() {
  const sql = neon(DB_URL);
  if (!ready) {
    ready = (async () => {
      await sql`CREATE TABLE IF NOT EXISTS gestor_state (
        id text PRIMARY KEY, data jsonb NOT NULL,
        version integer NOT NULL DEFAULT 1, updated_at timestamptz NOT NULL DEFAULT now())`;
      await sql`CREATE TABLE IF NOT EXISTS gestor_history (
        id bigserial PRIMARY KEY, data jsonb NOT NULL, version integer NOT NULL,
        saved_at timestamptz NOT NULL DEFAULT now())`;
    })().catch(e => { ready = null; throw e; });
  }
  return ready.then(() => sql);
}

const hash = s => createHash('sha256').update(String(s)).digest();
const sameKey = (a, b) => timingSafeEqual(hash(a), hash(b));

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!DB_URL) return res.status(503).json({ error: 'no_db' });
  if (!process.env.APP_PASSWORD) return res.status(503).json({ error: 'no_password' });
  if (!sameKey(req.headers['x-app-key'] || '', process.env.APP_PASSWORD)) return res.status(401).json({ error: 'unauthorized' });

  try {
    const sql = await db();

    if (req.method === 'GET') {
      const rows = await sql`SELECT data, version, updated_at FROM gestor_state WHERE id = 'main'`;
      if (!rows.length) return res.status(200).json({ offers: null, version: 0 });
      return res.status(200).json({ offers: rows[0].data, version: rows[0].version, updatedAt: rows[0].updated_at });
    }

    if (req.method === 'PUT') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      if (!Array.isArray(body.offers)) return res.status(400).json({ error: 'bad_request' });
      const base = Number(body.version) || 0;
      const json = JSON.stringify(body.offers);

      const rows = base === 0
        ? await sql`INSERT INTO gestor_state (id, data, version) VALUES ('main', ${json}::jsonb, 1)
                    ON CONFLICT (id) DO NOTHING RETURNING version`
        : await sql`UPDATE gestor_state SET data = ${json}::jsonb, version = version + 1, updated_at = now()
                    WHERE id = 'main' AND version = ${base} RETURNING version`;

      if (!rows.length) {
        const cur = await sql`SELECT data, version FROM gestor_state WHERE id = 'main'`;
        return res.status(409).json({ offers: cur[0] ? cur[0].data : null, version: cur[0] ? cur[0].version : 0 });
      }

      const version = rows[0].version;
      await sql`INSERT INTO gestor_history (data, version) VALUES (${json}::jsonb, ${version})`;
      await sql`DELETE FROM gestor_history WHERE id NOT IN (SELECT id FROM gestor_history ORDER BY id DESC LIMIT ${KEEP_HISTORY})`;
      return res.status(200).json({ version });
    }

    res.setHeader('Allow', 'GET, PUT');
    return res.status(405).json({ error: 'method_not_allowed' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'db_error' });
  }
}
