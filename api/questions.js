import { neon } from '@neondatabase/serverless';
import { ensureBank } from '../lib/bank/db.js';

const SUBJECT_RE = /^[A-Z_]{2,16}$/;
const UNIT_RE = /^[A-Z0-9]{1,4}$/;
const QID_RE = /^[A-Za-z0-9_\-:.]{1,64}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const DAILY_CANDIDATES = 14;
const ARENA_CANDIDATES = 16;

let sqlClient;
function getSql() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not configured');
  sqlClient ??= neon(process.env.DATABASE_URL);
  return sqlClient;
}

function json(body, status = 200, cache = 'no-store') {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': cache } });
}

const utcDateKey = () => new Date().toISOString().slice(0, 10);

export async function GET(request) {
  const params = new URL(request.url).searchParams;
  const mode = params.get('mode');
  try {
    const sql = getSql();
    await ensureBank(sql);

    if (mode === 'ids') {
      const ids = (params.get('ids') || '').split(',').filter(Boolean);
      if (ids.length < 1 || ids.length > 12 || !ids.every(id => QID_RE.test(id))) return json({ error: 'Invalid ids' }, 400);
      const rows = await sql`SELECT id, data FROM question_bank WHERE id = ANY(${ids}::text[])`;
      const byId = new Map(rows.map(r => [r.id, r.data]));
      return json({ questions: ids.map(id => byId.get(id)).filter(Boolean) });
    }

    const subject = params.get('subject') || '';
    const unit = params.get('unit') || '';
    if (!SUBJECT_RE.test(subject) || !UNIT_RE.test(unit)) return json({ error: 'Invalid subject or unit' }, 400);

    if (mode === 'daily') {
      const today = utcDateKey();
      const date = params.get('date') || today;
      if (!DATE_RE.test(date) || date > today || date < '2026-12-13') return json({ error: 'Invalid date' }, 400);
      const rows = await sql`
        SELECT data FROM question_bank
        WHERE pool = 'daily' AND subject = ${subject} AND unit = ${unit}
        ORDER BY md5(id || ':' || ${date}) LIMIT ${DAILY_CANDIDATES}`;
      return json({ date, questions: rows.map(r => r.data) }, 200, 'public, max-age=300');
    }

    if (mode === 'arena') {
      const rows = await sql`
        SELECT data FROM question_bank
        WHERE pool = 'arena' AND subject = ${subject} AND unit = ${unit}
        ORDER BY random() LIMIT ${ARENA_CANDIDATES}`;
      return json({ questions: rows.map(r => r.data) });
    }

    return json({ error: 'Unknown mode' }, 400);
  } catch (err) {
    console.error('[questions] request failed', err);
    return json({ error: 'Question bank unavailable' }, 503);
  }
}
