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
      return json({ date, questions: rows.map(r => r.data) });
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

export async function POST(request) {
  let body;
  try { body = await request.json(); } catch { return json({ error: 'Invalid JSON' }, 400); }
  const incoming = Array.isArray(body?.questions) ? body.questions : [];
  if (incoming.length < 1 || incoming.length > 50) {
    return json({ error: 'Provide between 1 and 50 questions' }, 400);
  }

  const rowsToInsert = [];
  for (let i = 0; i < incoming.length; i++) {
    const q = incoming[i];
    if (!q || typeof q !== 'object') return json({ error: `Invalid question at index ${i}` }, 400);

    const subject = String(q.subject || '').trim().toUpperCase();
    const unit = String(q.unit || '').trim().toUpperCase();
    if (!SUBJECT_RE.test(subject) || !UNIT_RE.test(unit)) {
      return json({ error: `Invalid subject or unit on Q${q.qNumber || i + 1}` }, 400);
    }

    const marks = Math.min(6, Math.max(1, Math.round(Number(q.marks) || 4)));
    const secPerMark = Math.min(300, Math.max(20, Math.round(Number(q.secPerMark) || 70)));
    const format = ['exact', 'multipart', 'rubric'].includes(q.format) ? q.format : 'exact';
    const question = String(q.question || '').trim().slice(0, 20000);
    if (!question) return json({ error: `Empty question text on Q${q.qNumber || i + 1}` }, 400);

    const rawId = String(q.id || `custom_${Date.now()}_${i}`).replace(/[^A-Za-z0-9_\-:.]/g, '');
    const baseId = (rawId.startsWith('custom_') ? rawId : `custom_${rawId}`).slice(0, 56);

    const targetPools = q.pool === 'daily' ? ['daily']
      : q.pool === 'arena' ? ['arena']
      : ['daily', 'arena'];

    for (const pool of targetPools) {
      const id = targetPools.length > 1 ? `${baseId}:${pool}` : baseId;
      if (!QID_RE.test(id)) return json({ error: 'Invalid question id' }, 400);

      const data = {
        id,
        subject,
        unit,
        pool,
        paperCode: String(q.paperCode || `${subject}/${unit}`).slice(0, 32),
        examSeries: String(q.examSeries || 'Past Paper').slice(0, 48),
        qNumber: String(q.qNumber || i + 1).slice(0, 16),
        marks,
        secPerMark,
        format,
        question,
        acceptedAnswers: Array.isArray(q.acceptedAnswers) ? q.acceptedAnswers.map(a => String(a).slice(0, 120)).filter(Boolean) : [],
        parts: Array.isArray(q.parts) ? q.parts : [],
        rubricCriteria: Array.isArray(q.rubricCriteria) ? q.rubricCriteria : [],
        markScheme: String(q.markScheme || 'Check official mark scheme.').slice(0, 20000),
        diagramKey: q.diagramKey ? String(q.diagramKey).slice(0, 48) : null
      };

      rowsToInsert.push({ id, subject, unit, pool, marks, data });
    }
  }

  try {
    const sql = getSql();
    await ensureBank(sql);
    await sql.query(
      `INSERT INTO question_bank (id, subject, unit, pool, marks, data)
       SELECT id, subject, unit, pool, marks, data FROM jsonb_to_recordset($1::jsonb)
         AS x(id text, subject text, unit text, pool text, marks int, data jsonb)
       ON CONFLICT (id) DO UPDATE SET
         subject = EXCLUDED.subject,
         unit = EXCLUDED.unit,
         pool = EXCLUDED.pool,
         marks = EXCLUDED.marks,
         data = EXCLUDED.data,
         updated_at = now()`,
      [JSON.stringify(rowsToInsert)]
    );
    return json({ inserted: incoming.length, rows: rowsToInsert.length }, 200);
  } catch (err) {
    console.error('[questions] POST failed', err);
    return json({ error: 'Could not save questions to database' }, 500);
  }
}
