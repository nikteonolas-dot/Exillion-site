import { neon } from '@neondatabase/serverless';
import { seedBank } from '../lib/bank/db.js';

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not configured');
const sql = neon(process.env.DATABASE_URL);

const bank = await seedBank(sql);
await sql.query('DELETE FROM question_bank WHERE NOT (id = ANY($1::text[]))', [bank.map(q => q.id)]);

const counts = await sql`SELECT subject, unit, pool, count(*)::int AS n FROM question_bank GROUP BY 1, 2, 3 ORDER BY 1, 2, 3`;
console.log(`Seeded ${bank.length} questions`);
console.table(counts);
