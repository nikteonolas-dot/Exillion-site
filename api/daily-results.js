import { neon } from '@neondatabase/serverless';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const DIVE_RE = /^[A-Z]{2,12}:[A-Z0-9]{1,4}$/;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const NAME_RE = /^[A-Za-z0-9_\- ]{1,16}$/;
const BOARD_SIZE = 10;

let sqlClient;
function getSql() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not configured');
  sqlClient ??= neon(process.env.DATABASE_URL);
  return sqlClient;
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }
  });
}

function utcDayKey(offsetDays = 0) {
  return new Date(Date.now() + offsetDays * 86400000).toISOString().slice(0, 10);
}

// A dive started just before midnight UTC may finish after it, so yesterday's key is still accepted.
function isOpenDay(dayKey) {
  return dayKey === utcDayKey(0) || dayKey === utcDayKey(-1);
}

function isInt(value, min, max) {
  return Number.isInteger(value) && value >= min && value <= max;
}

async function getStandings(sql, dayKey, diveCode, playerId) {
  const [totals] = await sql`
    SELECT count(*)::int AS players FROM daily_dive_results
    WHERE day_key = ${dayKey} AND dive_code = ${diveCode}`;

  const board = await sql`
    SELECT player_name, score, marks, total_marks,
           (player_id = ${playerId ?? '00000000-0000-4000-8000-000000000000'}::uuid) AS is_you
    FROM daily_dive_results
    WHERE day_key = ${dayKey} AND dive_code = ${diveCode}
    ORDER BY score DESC, completed_at ASC
    LIMIT ${BOARD_SIZE}`;

  let you = null;
  if (playerId) {
    const [row] = await sql`
      SELECT mine.score, mine.marks, mine.total_marks,
             (SELECT count(*)::int FROM daily_dive_results o
              WHERE o.day_key = mine.day_key AND o.dive_code = mine.dive_code
                AND (o.score > mine.score OR (o.score = mine.score AND o.completed_at < mine.completed_at))) AS ahead
      FROM daily_dive_results mine
      WHERE mine.day_key = ${dayKey} AND mine.dive_code = ${diveCode} AND mine.player_id = ${playerId}::uuid`;
    if (row) {
      const rank = row.ahead + 1;
      you = {
        score: row.score,
        marks: row.marks,
        totalMarks: row.total_marks,
        rank,
        topPct: Math.max(0.1, Math.ceil((rank / totals.players) * 1000) / 10)
      };
    }
  }

  return {
    dayKey,
    diveCode,
    players: totals.players,
    you,
    board: board.map((r, index) => ({
      name: r.player_name,
      score: r.score,
      marks: r.marks,
      totalMarks: r.total_marks,
      isYou: r.is_you,
      topPct: Math.max(0.1, Math.ceil(((index + 1) / totals.players) * 1000) / 10)
    }))
  };
}

export async function GET(request) {
  const url = new URL(request.url);
  const dayKey = url.searchParams.get('day') || '';
  const diveCode = url.searchParams.get('dive') || '';
  const playerId = url.searchParams.get('player') || null;

  if (!DAY_RE.test(dayKey) || !DIVE_RE.test(diveCode) || (playerId && !UUID_RE.test(playerId))) {
    return json({ error: 'Invalid query' }, 400);
  }

  try {
    return json(await getStandings(getSql(), dayKey, diveCode, playerId));
  } catch (err) {
    console.error('daily-results GET failed', err);
    return json({ error: 'Standings unavailable' }, 503);
  }
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Invalid JSON' }, 400);
  }

  const { playerId, playerName, dayKey, diveCode, score, marks, totalMarks } = body ?? {};
  const name = typeof playerName === 'string' ? playerName.trim() : '';

  if (
    typeof playerId !== 'string' || !UUID_RE.test(playerId) ||
    !NAME_RE.test(name) ||
    typeof dayKey !== 'string' || !DAY_RE.test(dayKey) || !isOpenDay(dayKey) ||
    typeof diveCode !== 'string' || !DIVE_RE.test(diveCode) ||
    !isInt(score, 0, 5000) ||
    !isInt(totalMarks, 1, 200) ||
    !isInt(marks, 0, totalMarks)
  ) {
    return json({ error: 'Invalid result' }, 400);
  }

  try {
    const sql = getSql();
    // Only the first completion of a dive counts; replays return the original standing.
    await sql`
      INSERT INTO daily_dive_results (day_key, dive_code, player_id, player_name, score, marks, total_marks)
      VALUES (${dayKey}, ${diveCode}, ${playerId}::uuid, ${name}, ${score}, ${marks}, ${totalMarks})
      ON CONFLICT (day_key, dive_code, player_id) DO NOTHING`;
    return json(await getStandings(sql, dayKey, diveCode, playerId), 201);
  } catch (err) {
    console.error('daily-results POST failed', err);
    return json({ error: 'Could not save result' }, 503);
  }
}
