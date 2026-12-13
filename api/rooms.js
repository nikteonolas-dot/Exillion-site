import { neon } from '@neondatabase/serverless';
import { randomBytes, randomInt, timingSafeEqual } from 'node:crypto';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const CODE_RE = /^[A-HJ-NP-Z2-9]{6}$/;
const NAME_RE = /^[A-Za-z0-9_\- ]{1,16}$/;
const SUBJECT_RE = /^[A-Z_]{2,16}$/;
const UNIT_RE = /^[A-Z0-9]{1,4}$/;
const QID_RE = /^[A-Za-z0-9_\-:.]{1,64}$/;
const TOKEN_RE = /^[a-f0-9]{48}$/;
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const MAX_PLAYERS = 8;
const MAX_POINTS_PER_ROUND = 400;
const ONLINE_MS = 15000;
const LOBBY_DROP_MS = 30000;
const ROUND_GRACE_S = 5;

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

const fail = (error, status = 400) => json({ error }, status);
const isInt = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;

function newCode() {
  let code = '';
  for (let i = 0; i < 6; i++) code += CODE_CHARS[randomInt(CODE_CHARS.length)];
  return code;
}

function sameToken(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  return timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

function parseRun(body) {
  const { subject, unit, questionIds, durations } = body;
  if (typeof subject !== 'string' || !SUBJECT_RE.test(subject)) return null;
  if (typeof unit !== 'string' || !UNIT_RE.test(unit)) return null;
  if (!Array.isArray(questionIds) || questionIds.length < 1 || questionIds.length > 10) return null;
  if (!questionIds.every(id => typeof id === 'string' && QID_RE.test(id))) return null;
  if (!Array.isArray(durations) || durations.length !== questionIds.length) return null;
  if (!durations.every(d => isInt(d, 20, 3600))) return null;
  return { subject, unit, questionIds, durations };
}

async function authPlayer(sql, code, playerId, token) {
  if (!CODE_RE.test(code || '') || !UUID_RE.test(playerId || '') || !TOKEN_RE.test(token || '')) return null;
  const [row] = await sql`
    SELECT p.token, r.host_id FROM mp_room_players p JOIN mp_rooms r ON r.code = p.room_code
    WHERE p.room_code = ${code} AND p.player_id = ${playerId}::uuid`;
  if (!row || !sameToken(row.token, token)) return null;
  return { isHost: row.host_id === playerId };
}

// Advances the shared round when every online player has answered or the round clock (plus grace) has run out.
async function advanceIfDue(sql, code) {
  const [room] = await sql`SELECT status, current_round, round_started_at, durations FROM mp_rooms WHERE code = ${code}`;
  if (!room || room.status !== 'active') return;
  const round = room.current_round;
  const limitS = (room.durations[round] || 300) + ROUND_GRACE_S;
  const [{ pending }] = await sql`
    SELECT count(*)::int AS pending FROM mp_room_players
    WHERE room_code = ${code} AND answered_round < ${round}
      AND last_seen > now() - make_interval(secs => ${ONLINE_MS / 1000})`;
  const expired = Date.now() - new Date(room.round_started_at).getTime() > limitS * 1000;
  if (pending > 0 && !expired) return;
  const next = round + 1;
  const done = next >= room.durations.length;
  await sql`
    UPDATE mp_rooms SET
      current_round = ${done ? round : next},
      status = ${done ? 'finished' : 'active'},
      round_started_at = now(), updated_at = now()
    WHERE code = ${code} AND status = 'active' AND current_round = ${round}`;
}

async function roomState(sql, code, playerId) {
  const [room] = await sql`
    SELECT code, host_id, status, subject, unit, question_ids, durations, current_round, round_started_at
    FROM mp_rooms WHERE code = ${code}`;
  if (!room) return null;
  const players = await sql`
    SELECT player_id, name, score, answered_round, joined_at,
           (last_seen > now() - make_interval(secs => ${ONLINE_MS / 1000})) AS online
    FROM mp_room_players WHERE room_code = ${code} ORDER BY joined_at ASC`;
  return {
    code: room.code,
    status: room.status,
    subject: room.subject,
    unit: room.unit,
    questionIds: room.question_ids,
    currentRound: room.current_round,
    roundElapsedMs: room.round_started_at ? Math.max(0, Date.now() - new Date(room.round_started_at).getTime()) : 0,
    isHost: room.host_id === playerId,
    players: players.map(p => ({
      name: p.name,
      score: p.score,
      answeredRound: p.answered_round,
      online: p.online,
      isHost: p.player_id === room.host_id,
      isYou: p.player_id === playerId
    }))
  };
}

export async function GET(request) {
  const url = new URL(request.url);
  const code = (url.searchParams.get('code') || '').toUpperCase();
  const playerId = url.searchParams.get('player') || '';
  const token = url.searchParams.get('token') || '';
  try {
    const sql = getSql();
    const auth = await authPlayer(sql, code, playerId, token);
    if (!auth) return fail('Not in this room', 403);
    await sql`UPDATE mp_room_players SET last_seen = now() WHERE room_code = ${code} AND player_id = ${playerId}::uuid`;
    await sql`
      DELETE FROM mp_room_players p USING mp_rooms r
      WHERE p.room_code = ${code} AND r.code = p.room_code AND r.status = 'lobby'
        AND p.player_id <> r.host_id AND p.last_seen < now() - make_interval(secs => ${LOBBY_DROP_MS / 1000})`;
    await advanceIfDue(sql, code);
    const state = await roomState(sql, code, playerId);
    return state ? json(state) : fail('Room closed', 404);
  } catch (err) {
    console.error('[rooms] GET failed', err);
    return fail('Server error', 500);
  }
}

export async function POST(request) {
  let body;
  try { body = await request.json(); } catch { return fail('Invalid JSON'); }
  if (!body || typeof body !== 'object') return fail('Invalid body');

  const { action, playerId } = body;
  const code = typeof body.code === 'string' ? body.code.trim().toUpperCase() : '';
  if (!UUID_RE.test(playerId || '')) return fail('Invalid player');

  try {
    const sql = getSql();

    if (action === 'create') {
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      if (!NAME_RE.test(name)) return fail('Invalid name');
      const run = parseRun(body);
      if (!run) return fail('Invalid paper selection');
      const [{ n }] = await sql`
        SELECT count(*)::int AS n FROM question_bank
        WHERE pool = 'arena' AND subject = ${run.subject} AND unit = ${run.unit} AND id = ANY(${run.questionIds}::text[])`;
      if (n !== new Set(run.questionIds).size || n !== run.questionIds.length) return fail('Questions must come from the multiplayer bank');
      await sql`DELETE FROM mp_rooms WHERE updated_at < now() - interval '1 day'`;
      const token = randomBytes(24).toString('hex');
      for (let attempt = 0; attempt < 5; attempt++) {
        const roomCode = newCode();
        const inserted = await sql`
          INSERT INTO mp_rooms (code, host_id, status, subject, unit, question_ids, durations)
          VALUES (${roomCode}, ${playerId}::uuid, 'lobby', ${run.subject}, ${run.unit},
                  ${JSON.stringify(run.questionIds)}::jsonb, ${JSON.stringify(run.durations)}::jsonb)
          ON CONFLICT (code) DO NOTHING RETURNING code`;
        if (!inserted.length) continue;
        await sql`
          INSERT INTO mp_room_players (room_code, player_id, token, name)
          VALUES (${roomCode}, ${playerId}::uuid, ${token}, ${name})`;
        return json({ token, room: await roomState(sql, roomCode, playerId) });
      }
      return fail('Could not allocate a room code, try again', 503);
    }

    if (action === 'join') {
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      if (!CODE_RE.test(code)) return fail('Room codes are 6 characters');
      if (!NAME_RE.test(name)) return fail('Invalid name');
      const [room] = await sql`SELECT status FROM mp_rooms WHERE code = ${code}`;
      if (!room) return fail('Room not found — check the code', 404);
      const [existing] = await sql`
        SELECT token FROM mp_room_players WHERE room_code = ${code} AND player_id = ${playerId}::uuid`;
      if (existing) {
        if (!sameToken(existing.token, body.token)) return fail('Already joined from another tab', 409);
        await sql`UPDATE mp_room_players SET name = ${name}, last_seen = now() WHERE room_code = ${code} AND player_id = ${playerId}::uuid`;
        return json({ token: existing.token, room: await roomState(sql, code, playerId) });
      }
      if (room.status !== 'lobby') return fail('That match has already started', 409);
      const [{ count }] = await sql`SELECT count(*)::int AS count FROM mp_room_players WHERE room_code = ${code}`;
      if (count >= MAX_PLAYERS) return fail('Room is full', 409);
      const token = randomBytes(24).toString('hex');
      await sql`
        INSERT INTO mp_room_players (room_code, player_id, token, name)
        VALUES (${code}, ${playerId}::uuid, ${token}, ${name})`;
      await sql`UPDATE mp_rooms SET updated_at = now() WHERE code = ${code}`;
      return json({ token, room: await roomState(sql, code, playerId) });
    }

    const auth = await authPlayer(sql, code, playerId, body.token);
    if (!auth) return fail('Not in this room', 403);

    if (action === 'start') {
      if (!auth.isHost) return fail('Only the host can start', 403);
      const [{ count }] = await sql`
        SELECT count(*)::int AS count FROM mp_room_players
        WHERE room_code = ${code} AND last_seen > now() - make_interval(secs => ${ONLINE_MS / 1000})`;
      if (count < 2) return fail('Wait for at least one other player', 409);
      const started = await sql`
        UPDATE mp_rooms SET status = 'active', current_round = 0, round_started_at = now(), updated_at = now()
        WHERE code = ${code} AND status = 'lobby' RETURNING code`;
      if (!started.length) return fail('Match already started', 409);
      await sql`UPDATE mp_room_players SET score = 0, answered_round = -1 WHERE room_code = ${code}`;
      return json({ room: await roomState(sql, code, playerId) });
    }

    if (action === 'answer') {
      const { round, score } = body;
      if (!isInt(round, 0, 9) || !isInt(score, 0, MAX_POINTS_PER_ROUND * 10)) return fail('Invalid answer');
      const updated = await sql`
        UPDATE mp_room_players p SET score = ${score}, answered_round = ${round}, last_seen = now()
        FROM mp_rooms r
        WHERE p.room_code = ${code} AND p.player_id = ${playerId}::uuid AND r.code = p.room_code
          AND r.status = 'active' AND r.current_round = ${round} AND p.answered_round < ${round}
          AND ${score} <= p.score + ${MAX_POINTS_PER_ROUND}
        RETURNING p.score`;
      if (!updated.length) return fail('Round already closed', 409);
      await advanceIfDue(sql, code);
      return json({ room: await roomState(sql, code, playerId) });
    }

    if (action === 'rematch') {
      if (!auth.isHost) return fail('Only the host can set up a rematch', 403);
      const run = parseRun(body);
      if (!run) return fail('Invalid paper selection');
      await sql`
        UPDATE mp_rooms SET status = 'lobby', subject = ${run.subject}, unit = ${run.unit},
          question_ids = ${JSON.stringify(run.questionIds)}::jsonb, durations = ${JSON.stringify(run.durations)}::jsonb,
          current_round = 0, round_started_at = NULL, updated_at = now()
        WHERE code = ${code}`;
      await sql`UPDATE mp_room_players SET score = 0, answered_round = -1 WHERE room_code = ${code}`;
      return json({ room: await roomState(sql, code, playerId) });
    }

    if (action === 'leave') {
      await sql`DELETE FROM mp_room_players WHERE room_code = ${code} AND player_id = ${playerId}::uuid`;
      if (auth.isHost) {
        const [next] = await sql`
          SELECT player_id FROM mp_room_players WHERE room_code = ${code} ORDER BY joined_at ASC LIMIT 1`;
        if (next) await sql`UPDATE mp_rooms SET host_id = ${next.player_id}, updated_at = now() WHERE code = ${code}`;
        else await sql`DELETE FROM mp_rooms WHERE code = ${code}`;
      }
      return json({ ok: true });
    }

    return fail('Unknown action');
  } catch (err) {
    console.error('[rooms] POST failed', err);
    return fail('Server error', 500);
  }
}
