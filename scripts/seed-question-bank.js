import { neon } from '@neondatabase/serverless';
import { buildBank } from '../lib/bank/index.js';

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not configured');
const sql = neon(process.env.DATABASE_URL);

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

const bank = buildBank();
const ids = bank.map(q => q.id);

for (let i = 0; i < bank.length; i += 400) {
  const batch = bank.slice(i, i + 400);
  await sql.query(
    `INSERT INTO question_bank (id, subject, unit, pool, marks, data)
     SELECT id, subject, unit, pool, marks, data FROM jsonb_to_recordset($1::jsonb)
       AS x(id text, subject text, unit text, pool text, marks int, data jsonb)
     ON CONFLICT (id) DO UPDATE SET subject = EXCLUDED.subject, unit = EXCLUDED.unit, pool = EXCLUDED.pool,
       marks = EXCLUDED.marks, data = EXCLUDED.data, updated_at = now()`,
    [JSON.stringify(batch)]
  );
}
await sql.query('DELETE FROM question_bank WHERE NOT (id = ANY($1::text[]))', [ids]);

const counts = await sql`SELECT subject, unit, pool, count(*)::int AS n FROM question_bank GROUP BY 1, 2, 3 ORDER BY 1, 2, 3`;
console.log(`Seeded ${bank.length} questions`);
console.table(counts);
