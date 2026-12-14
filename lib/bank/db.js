import { createHash } from 'node:crypto';
import { buildBank } from './index.js';

const TARGET_MARKS = 20;
const MAX_QUESTIONS = 7;
const MAX_QUESTION_MARKS = 6;
const ARENA_CANDIDATES = 16;

export async function seedBank(sql) {
  await sql`
    CREATE TABLE IF NOT EXISTS question_bank (
      id TEXT PRIMARY KEY,
      subject TEXT NOT NULL,
      unit TEXT NOT NULL,
      pool TEXT NOT NULL CHECK (pool IN ('daily', 'arena')),
      marks INT NOT NULL,
      data JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`;
  await sql`CREATE INDEX IF NOT EXISTS question_bank_lookup ON question_bank (subject, unit, pool)`;

  await sql`CREATE TABLE IF NOT EXISTS question_bank_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)`;

  const bank = buildBank();
  for (let i = 0; i < bank.length; i += 400) {
    await sql.query(
      `INSERT INTO question_bank (id, subject, unit, pool, marks, data)
       SELECT id, subject, unit, pool, marks, data FROM jsonb_to_recordset($1::jsonb)
         AS x(id text, subject text, unit text, pool text, marks int, data jsonb)
       ON CONFLICT (id) DO UPDATE SET subject = EXCLUDED.subject, unit = EXCLUDED.unit, pool = EXCLUDED.pool,
         marks = EXCLUDED.marks, data = EXCLUDED.data, updated_at = now()`,
      [JSON.stringify(bank.slice(i, i + 400))]
    );
  }
  await sql`DELETE FROM question_bank WHERE id NOT LIKE 'custom_%' AND NOT (id = ANY(${bank.map(q => q.id)}::text[]))`;
  await sql`
    INSERT INTO question_bank_meta (key, value) VALUES ('fingerprint', ${bankFingerprint(bank)})
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`;
  return bank;
}

export function bankFingerprint(bank = buildBank()) {
  return createHash('sha256').update(JSON.stringify(bank)).digest('hex');
}

// Seeds a fresh database and re-syncs whenever the bank's content changes (e.g. corrected marks).
let ready;
export function ensureBank(sql) {
  ready ??= (async () => {
    const [{ exists }] = await sql`SELECT to_regclass('public.question_bank_meta') IS NOT NULL AS exists`;
    if (exists) {
      const rows = await sql`SELECT value FROM question_bank_meta WHERE key = 'fingerprint'`;
      if (rows[0]?.value === bankFingerprint()) return;
    }
    await seedBank(sql);
  })().catch(err => { ready = undefined; throw err; });
  return ready;
}

export async function drawArenaRun(sql, subject, unit) {
  await ensureBank(sql);
  const rows = await sql`
    SELECT data FROM question_bank
    WHERE pool = 'arena' AND subject = ${subject} AND unit = ${unit}
    ORDER BY random() LIMIT ${ARENA_CANDIDATES}`;
  const selected = [];
  let total = 0;
  for (const { data: q } of rows) {
    if (q.marks > MAX_QUESTION_MARKS) continue;
    if (total === 0 || total + q.marks <= TARGET_MARKS + 2) {
      selected.push(q);
      total += q.marks;
      if (total >= TARGET_MARKS - 2 || selected.length >= MAX_QUESTIONS) break;
    }
  }
  return selected;
}

export const arenaDurations = questions =>
  questions.map(q => Math.min(3600, Math.max(20, q.marks * (q.secPerMark || 70))));
