import { UNIT_CODES, rngFrom } from './core.js';
import maths from './maths.js';
import sciences from './sciences.js';
import humanities from './humanities.js';

export const TEMPLATES = [...maths, ...sciences, ...humanities];

function answerIsValid(a) {
  const s = String(a);
  if (/^-?\d+(\.\d+)?\/-?\d+(\.\d+)?$/.test(s)) {
    const [n, d] = s.split('/').map(Number);
    return d !== 0 && Number.isFinite(n / d);
  }
  return /^-?(\d+(\.\d+)?|\.\d+)$/.test(s) && Number.isFinite(Number(s));
}

function toQuestion(t, q, n) {
  const base = {
    id: `B_${t.subject}_${t.unit}_${t.key}_${n}`,
    subject: t.subject,
    unit: t.unit,
    paperCode: UNIT_CODES[t.subject][t.unit],
    examSeries: 'Exam-style',
    qNumber: `${t.key.toUpperCase()}-${n + 1}`,
    marks: q.marks,
    secPerMark: 72,
    format: q.format,
    question: `<div class="q-subpart"><span>${q.stem}</span><span class="q-submarks">(${q.marks})</span></div>`,
    markScheme: q.scheme
  };
  if (q.format === 'exact') return { ...base, placeholder: q.placeholder, acceptedAnswers: q.answers };
  return { ...base, rubricCriteria: q.criteria };
}

export function buildBank() {
  const out = [];
  for (const t of TEMPLATES) {
    if (!UNIT_CODES[t.subject]?.[t.unit]) throw new Error(`Unknown unit ${t.subject}/${t.unit}`);
    const seen = new Set();
    let n = 0;
    for (let attempt = 0; attempt < t.variants * 6 && n < t.variants; attempt++) {
      const rng = rngFrom(`${t.subject}:${t.unit}:${t.key}:${attempt}`);
      const q = t.gen(rng, attempt);
      if (!q || seen.has(q.stem)) continue;
      if (q.format === 'exact' && (!q.answers.length || !q.answers.every(answerIsValid))) continue;
      seen.add(q.stem);
      const question = toQuestion(t, q, n);
      out.push({ id: question.id, subject: t.subject, unit: t.unit, pool: n % 2 === 0 ? 'daily' : 'arena', marks: q.marks, data: question });
      n++;
    }
  }
  return out;
}
