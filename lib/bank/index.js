import { UNIT_CODES, rngFrom, schemeMarks, weightCriteria, rubricSchemeHtml } from './core.js';
import { PAST_PAPER_QUESTIONS } from './past-papers.js';
import maths from './maths.js';
import sciences from './sciences.js';
import humanities from './humanities.js';

export const TEMPLATES = [...maths, ...sciences, ...humanities];

// Extended essays (over 6 marks) are switched off for now; short written answers stay.
export const MAX_WRITTEN_MARKS = 6;

function answerIsValid(a) {
  const s = String(a);
  if (/^-?\d+(\.\d+)?\/-?\d+(\.\d+)?$/.test(s)) {
    const [n, d] = s.split('/').map(Number);
    return d !== 0 && Number.isFinite(n / d);
  }
  return /^-?(\d+(\.\d+)?|\.\d+)$/.test(s) && Number.isFinite(Number(s));
}

const DIAGRAM_NOTE = ' <em class="q-diagram-note">(You cannot draw here. Where a diagram would help, describe in words what it shows: the curves, any shift, the new equilibrium and any shaded area.)</em>';

function toQuestion(t, q, n, meta = {}) {
  if (q.format === 'rubric') {
    const criteria = weightCriteria(q.criteria || [], q.marks);
    const stem = criteria.some((c) => c.diagram) && !/describe in words/i.test(q.stem) ? q.stem + DIAGRAM_NOTE : q.stem;
    q = { ...q, stem, criteria, scheme: rubricSchemeHtml(q.scheme, criteria, q.marks) };
  }
  const base = {
    id: meta.id || `B_${t.subject}_${t.unit}_${t.key}_${n}`,
    subject: t.subject,
    unit: t.unit,
    paperCode: UNIT_CODES[t.subject]?.[t.unit],
    examSeries: meta.examSeries || 'Exam-style',
    qNumber: meta.qNumber || `${t.key.toUpperCase()}-${n + 1}`,
    source: meta.source || 'exam_style',
    marks: q.marks,
    secPerMark: 72,
    format: q.format,
    question: `<div class="q-subpart"><span>${q.stem}</span><span class="q-submarks">(${q.marks})</span></div>`,
    markScheme: q.scheme
  };
  if (q.format === 'exact') return { ...base, placeholder: q.placeholder, acceptedAnswers: q.answers };
  return { ...base, rubricCriteria: q.criteria };
}

// Topics that belong to a different paper. WEC11 (Unit 1) is microeconomics only;
// national-economy content is examined in WEC12 (Unit 2) and WEC14 (Unit 4).
const OFF_SPEC = {
  'ECONOMICS:U1': /aggregate (demand|supply)|\bAD\b|\bAS\b|\bGDP\b|inflation|deflation|monetary policy|fiscal policy|interest rates?|quantitative easing|multiplier|unemployment|balance of payments|current account|exchange rates?|economic growth|recession|output gap|\bMPC\b|\bMPS\b/i,
  'ECONOMICS:U2': /consumer surplus|tax incidence|price elasticity of supply|externalit/i,
  'BUSINESS:U1': /net present value|investment appraisal|break-even|ratio analysis/i
};

const plain = (html) => String(html || '').replace(/<[^>]+>/g, ' ');

export function validateQuestion(q) {
  const problems = [];
  const code = UNIT_CODES[q.subject]?.[q.unit];
  if (!code) problems.push(`unknown unit ${q.subject}/${q.unit}`);
  else if (q.paperCode !== code) problems.push(`paper code ${q.paperCode} does not belong to ${q.subject} ${q.unit} (${code})`);
  if (!Number.isInteger(q.marks) || q.marks < 1 || q.marks > 30) problems.push(`invalid marks ${q.marks}`);
  if (q.format === 'exact') {
    const awarded = schemeMarks(q.markScheme);
    if (awarded !== q.marks) problems.push(`awards ${q.marks} marks but its scheme gives ${awarded}`);
  } else {
    const crits = q.rubricCriteria || [];
    const total = crits.reduce((s, c) => s + (c.marks || 0), 0);
    if (!crits.length) problems.push('rubric question has no criteria');
    else if (total !== q.marks) problems.push(`awards ${q.marks} marks but its criteria give ${total}`);
    crits.forEach((c) => { if ((c.keywords || []).length < (c.marks || 0)) problems.push(`criterion "${c.text}" is worth ${c.marks} but has only ${c.keywords.length} keywords`); });
  }
  const guard = OFF_SPEC[`${q.subject}:${q.unit}`];
  const prose = plain(q.question.replace(/<figure[\s\S]*?<\/figure>/g, ''));
  if (guard && guard.test(prose)) problems.push(`stem contains content from another unit (${prose.match(guard)[0]})`);
  return problems;
}

function fromPastPaper(p) {
  return toQuestion(
    { subject: p.subject, unit: p.unit, key: '' },
    { format: p.format, stem: p.stem, answers: p.answers, criteria: p.criteria, scheme: p.scheme, placeholder: p.placeholder, marks: p.marks },
    0,
    { id: p.id, examSeries: p.examSeries, qNumber: p.qNumber, source: 'past_paper' }
  );
}

export function buildBank() {
  const out = [];
  const errors = [];
  const add = (question, pool) => {
    if (question.format === 'rubric' && question.marks > MAX_WRITTEN_MARKS) return;
    const problems = validateQuestion(question);
    if (problems.length) { errors.push(`${question.id}: ${problems.join('; ')}`); return; }
    out.push({ id: question.id, subject: question.subject, unit: question.unit, pool, marks: question.marks, data: question });
  };

  PAST_PAPER_QUESTIONS.forEach((p, i) => add(fromPastPaper(p), i % 2 === 0 ? 'daily' : 'arena'));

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
      add(toQuestion(t, q, n), n % 2 === 0 ? 'daily' : 'arena');
      n++;
    }
  }
  if (errors.length) throw new Error(`Question bank failed validation:\n${errors.join('\n')}`);
  return out;
}
