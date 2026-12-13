export const UNIT_CODES = {
  MATHS: { P1: 'WMA11/01', P2: 'WMA12/01', P3: 'WMA13/01', P4: 'WMA14/01', M1: 'WME01/01', S1: 'WMS01/01', D1: 'WDM11/01' },
  FURTHER_MATHS: { FP1: 'WFM01/01', FP2: 'WFM02/01', FP3: 'WFM03/01' },
  PHYSICS: { U1: 'WPH11/01', U2: 'WPH12/01', U3: 'WPH13/01', U4: 'WPH14/01', U5: 'WPH15/01', U6: 'WPH16/01' },
  CHEMISTRY: { U1: 'WCH11/01', U2: 'WCH12/01', U3: 'WCH13/01', U4: 'WCH14/01', U5: 'WCH15/01', U6: 'WCH16/01' },
  BIOLOGY: { U1: 'WBI11/01', U2: 'WBI12/01', U3: 'WBI13/01', U4: 'WBI14/01', U5: 'WBI15/01', U6: 'WBI16/01' },
  ECONOMICS: { U1: 'WEC11/01', U2: 'WEC12/01', U3: 'WEC13/01', U4: 'WEC14/01' },
  BUSINESS: { U1: 'WBS11/01', U2: 'WBS12/01', U3: 'WBS13/01', U4: 'WBS14/01' },
  GEOGRAPHY: { U1: 'WGE01/01', U2: 'WGE02/01', U3: 'WGE03/01', U4: 'WGE04/01' }
};

export function rngFrom(seedStr) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6D2B79F5;
    let t = Math.imul(h ^ (h >>> 15), h | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const ri = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
export const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
export const nz = (rng, a, b) => { let v = 0; while (v === 0) v = ri(rng, a, b); return v; };
export const step = (rng, a, b, s) => Number((a + s * ri(rng, 0, Math.round((b - a) / s))).toFixed(6));

export const sf = (x, n = 3) => Number(Number(x).toPrecision(n));
export const dp = (x, n) => Number(Number(x).toFixed(n));
export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };

export function frac(n, d) {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d);
  return { n: n / g, d: d / g, value: n / d, text: d / g === 1 ? String(n / g) : `${n / g}/${d / g}` };
}

export const ansSF = (x) => [...new Set([String(sf(x, 3)), String(sf(x, 4))])];
export const ansFrac = (f) => [...new Set([f.text, String(dp(f.value, 3))])];
export const ansInt = (x) => [String(Math.round(x))];

export const sup = (s) => `<sup>${s}</sup>`;
export const sub = (s) => `<sub>${s}</sub>`;
export const em = (s) => `<em>${s}</em>`;
export const fx = (x) => (Number.isInteger(x) ? String(x) : String(sf(x, 4))).replace('-', '−');

export function poly(terms) {
  let out = '';
  terms.forEach(([c, p]) => {
    if (c === 0) return;
    const sign = c < 0 ? ' − ' : (out ? ' + ' : '');
    const a = Math.abs(c);
    const coeff = (a === 1 && p !== '') ? '' : fx(a);
    out += sign + coeff + p;
  });
  return out || '0';
}

export const M = (lines) => lines.map(([tag, txt]) => `<strong>${tag}:</strong> ${txt}`).join('<br/>');

const MARK_TAG_RE = /<strong>[MAB](\d+):<\/strong>/g;
export const schemeMarks = (scheme) => [...String(scheme || '').matchAll(MARK_TAG_RE)].reduce((n, m) => n + Number(m[1]), 0);

// A point-marked question is worth exactly the M/A/B marks its scheme awards, as in a Pearson mark scheme.
export function exactQ({ stem, answers, scheme, placeholder, marks }) {
  return { format: 'exact', stem, answers, scheme, placeholder: placeholder || 'Enter numeric value...', marks: schemeMarks(scheme) || marks };
}

export function rubricQ({ stem, criteria, scheme, marks }) {
  return { format: 'rubric', stem, criteria, scheme, marks };
}

export function T(subject, unit, key, gen, opts = {}) {
  return { subject, unit, key, gen, variants: opts.variants || 40 };
}

export function crit(code, text, keywords) {
  return { code, text, keywords };
}
