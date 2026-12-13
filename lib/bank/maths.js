import { T, exactQ, ri, nz, pick, step, sf, dp, frac, gcd, ansSF, ansFrac, ansInt, poly, sup, em, fx, M } from './core.js';

const x = em('x'), y = em('y');
const G = 9.8;
const DEG = Math.PI / 180;

const P1 = [
  T('MATHS', 'P1', 'disc', (r) => {
    const a = ri(r, 1, 5), b = nz(r, -9, 9), c = nz(r, -9, 9);
    const d = b * b - 4 * a * c;
    return exactQ({ marks: 2, stem: `Find the value of the discriminant of f(${x}) = ${poly([[a, `${x}${sup(2)}`], [b, x], [c, '']])}.`,
      answers: ansInt(d), scheme: M([['M1', `b${sup(2)} − 4ac = (${b})${sup(2)} − 4(${a})(${c})`], ['A1', `<strong>${d}</strong>`]]) });
  }),
  T('MATHS', 'P1', 'grad', (r) => {
    const a = nz(r, -4, 5), n = ri(r, 2, 4), b = nz(r, -8, 8), c = ri(r, -9, 9), p = nz(r, -3, 3);
    const g = a * n * p ** (n - 1) + b;
    return exactQ({ marks: 4, stem: `A curve has equation ${y} = ${poly([[a, `${x}${sup(n)}`], [b, x], [c, '']])}. Find the gradient of the curve at the point where ${x} = ${p}.`,
      answers: ansInt(g), scheme: M([['M1', `d${y}/d${x} = ${poly([[a * n, n - 1 === 1 ? x : `${x}${sup(n - 1)}`], [b, '']])}`], ['M1', `Substitute ${x} = ${p}`], ['A1', `Gradient = <strong>${g}</strong>`]]) });
  }),
  T('MATHS', 'P1', 'indices', (r) => {
    const k = ri(r, 2, 5), neg = r() < 0.4, N = k ** 3;
    const val = neg ? frac(1, k * k) : frac(k * k, 1);
    return exactQ({ marks: 2, stem: `Without using a calculator, evaluate ${N}${sup(`${neg ? '−' : ''}2/3`)}.`,
      answers: ansFrac(val), placeholder: 'Enter exact value (e.g. 1/4)...',
      scheme: M([['M1', `${N}${sup('1/3')} = ${k}`], ['A1', `${neg ? `1 / ${k}${sup(2)}` : `${k}${sup(2)}`} = <strong>${val.text}</strong>`]]) });
  }),
  T('MATHS', 'P1', 'linegrad', (r) => {
    const x1 = ri(r, -6, 6), y1 = ri(r, -6, 6); let x2 = ri(r, -6, 6); if (x2 === x1) x2 += 3;
    const y2 = ri(r, -8, 8), m = frac(y2 - y1, x2 - x1), c = frac((y1 * (x2 - x1)) - x1 * (y2 - y1), x2 - x1);
    return exactQ({ marks: 3, stem: `The line ${em('l')} passes through A(${x1}, ${y1}) and B(${x2}, ${y2}). Find the ${y}-intercept of ${em('l')}, giving your answer as an exact value.`,
      answers: ansFrac(c), placeholder: 'Enter exact value...',
      scheme: M([['M1', `m = (${y2} − ${y1}) / (${x2} − ${x1}) = ${m.text}`], ['M1', `${y} − ${y1} = ${m.text}(${x} − ${x1})`], ['A1', `${y}-intercept = <strong>${c.text}</strong>`]]) });
  }),
  T('MATHS', 'P1', 'sector', (r) => {
    const rad = ri(r, 4, 15), th = step(r, 0.4, 2.4, 0.1), area = 0.5 * rad * rad * th;
    return exactQ({ marks: 3, stem: `A sector OAB of a circle has radius ${rad} cm and angle AOB = ${th} radians. Find the area of the sector in cm².`,
      answers: ansSF(area), scheme: M([['M1', `Area = ½${em('r')}${sup(2)}θ = ½ × ${rad}${sup(2)} × ${th}`], ['A1', `<strong>${sf(area)}</strong> cm²`]]) });
  }),
  T('MATHS', 'P1', 'cosrule', (r) => {
    const a = ri(r, 4, 14), b = ri(r, 4, 14), C = ri(r, 25, 140);
    const c = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(C * DEG));
    return exactQ({ marks: 3, stem: `In triangle ABC, BC = ${a} cm, AC = ${b} cm and angle ACB = ${C}°. Find the length of AB in cm to 3 significant figures.`,
      answers: ansSF(c), scheme: M([['M1', `AB${sup(2)} = ${a}${sup(2)} + ${b}${sup(2)} − 2(${a})(${b})cos ${C}°`], ['A1', `AB = <strong>${sf(c)}</strong> cm`]]) });
  }),
  T('MATHS', 'P1', 'ineq', (r) => {
    const p = ri(r, -7, 2), q = p + ri(r, 3, 9);
    const b = -(p + q), c = p * q, n = q - p - 1;
    return exactQ({ marks: 3, stem: `Find the number of integer values of ${x} that satisfy ${poly([[1, `${x}${sup(2)}`], [b, x], [c, '']])} &lt; 0.`,
      answers: ansInt(n), scheme: M([['M1', `Critical values: (${x} − ${p})(${x} − ${q}) = 0 ⇒ ${x} = ${p}, ${q}`], ['M1', `${p} &lt; ${x} &lt; ${q}`], ['A1', `<strong>${n}</strong> integers`]]) });
  }),
  T('MATHS', 'P1', 'integrate', (r) => {
    const a = nz(r, -4, 6), n = ri(r, 2, 4), b = nz(r, -6, 6), p = ri(r, 1, 3), k = ri(r, -10, 10);
    const coeff = frac(a, n + 1), val = coeff.value * p ** (n + 1) + b * p + k;
    return exactQ({ marks: 4, stem: `Given that d${y}/d${x} = ${poly([[a, `${x}${sup(n)}`], [b, '']])} and that the curve passes through (0, ${k}), find the value of ${y} when ${x} = ${p}.`,
      answers: [...new Set([...ansFrac(frac(Math.round(val * (n + 1)), n + 1)), ...ansSF(val)])], placeholder: 'Enter value...',
      scheme: M([['M1', `${y} = ${coeff.text}${x}${sup(n + 1)} ${b < 0 ? '−' : '+'} ${Math.abs(b)}${x} + c`], ['M1', `c = ${k}`], ['A1', `${y} = <strong>${frac(Math.round(val * (n + 1)), n + 1).text}</strong>`]]) });
  })
];

const P2 = [
  T('MATHS', 'P2', 'apsum', (r) => {
    const a = ri(r, -10, 25), d = nz(r, -4, 7), n = ri(r, 10, 40), S = n * (2 * a + (n - 1) * d) / 2;
    return exactQ({ marks: 3, stem: `An arithmetic series has first term ${a} and common difference ${d}. Find the sum of the first ${n} terms.`,
      answers: ansInt(S), scheme: M([['M1', `S${'<sub>n</sub>'} = ${n}/2 [2(${a}) + (${n} − 1)(${d})]`], ['A1', `<strong>${S}</strong>`]]) });
  }),
  T('MATHS', 'P2', 'gpinf', (r) => {
    const a = ri(r, 3, 60), [rn, rd] = pick(r, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [-1, 2], [2, 5], [3, 5], [4, 5], [-1, 3]]);
    const S = frac(a * rd, rd - rn);
    return exactQ({ marks: 2, stem: `A geometric series has first term ${a} and common ratio ${rn}/${rd}. Find the sum to infinity of the series.`,
      answers: ansFrac(S), scheme: M([['M1', `S∞ = a / (1 − r) = ${a} / (1 − ${rn}/${rd})`], ['A1', `<strong>${S.text}</strong>`]]) });
  }),
  T('MATHS', 'P2', 'binom', (r) => {
    const n = ri(r, 5, 9), k = ri(r, 2, 3), a = nz(r, -3, 3);
    let C = 1; for (let i = 0; i < k; i++) C = C * (n - i) / (i + 1);
    const coeff = C * a ** k;
    return exactQ({ marks: 3, stem: `Find the coefficient of ${x}${sup(k)} in the binomial expansion of (1 ${a < 0 ? '−' : '+'} ${Math.abs(a) === 1 ? '' : Math.abs(a)}${x})${sup(n)}.`,
      answers: ansInt(coeff), scheme: M([['M1', `<sup>${n}</sup>C<sub>${k}</sub> × (${a})${sup(k)}`], ['A1', `${C} × ${a ** k} = <strong>${coeff}</strong>`]]) });
  }),
  T('MATHS', 'P2', 'logsolve', (r) => {
    const a = ri(r, 2, 9), b = ri(r, 5, 200); if (Math.log(b) / Math.log(a) % 1 === 0) return null;
    const v = Math.log(b) / Math.log(a);
    return exactQ({ marks: 3, stem: `Solve ${a}${sup(x)} = ${b}, giving your answer to 3 significant figures.`,
      answers: ansSF(v), scheme: M([['M1', `${x} log ${a} = log ${b}`], ['M1', `${x} = log ${b} / log ${a}`], ['A1', `${x} = <strong>${sf(v)}</strong>`]]) });
  }),
  T('MATHS', 'P2', 'defint', (r) => {
    const a = pick(r, [3, 6, -3, 9]), b = pick(r, [2, 4, -2, -4, 6]), c = ri(r, -5, 8), p = ri(r, -2, 1), q = p + ri(r, 1, 3);
    const I = a * (q ** 3 - p ** 3) / 3 + b * (q * q - p * p) / 2 + c * (q - p);
    return exactQ({ marks: 4, stem: `Find the exact value of ∫<sub>${p}</sub><sup>${q}</sup> (${poly([[a, `${x}${sup(2)}`], [b, x], [c, '']])}) d${x}.`,
      answers: ansInt(I), scheme: M([['M1', `[${poly([[a / 3, `${x}${sup(3)}`], [b / 2, `${x}${sup(2)}`], [c, x]])}] from ${p} to ${q}`], ['M1', 'Substitute limits and subtract'], ['A1', `<strong>${I}</strong>`]]) });
  }),
  T('MATHS', 'P2', 'circle', (r) => {
    const h = ri(r, -6, 6), k = ri(r, -6, 6), [p, q, rr] = pick(r, [[3, 4, 5], [5, 12, 13], [6, 8, 10], [1, 0, 1], [2, 0, 2], [0, 3, 3], [0, 4, 4], [8, 15, 17]]);
    void p; void q;
    const D = -2 * h, E = -2 * k, F = h * h + k * k - rr * rr;
    return exactQ({ marks: 3, stem: `The circle C has equation ${poly([[1, `${x}${sup(2)}`], [1, `${y}${sup(2)}`], [D, x], [E, y], [F, '']])} = 0. Find the radius of C.`,
      answers: ansInt(rr), scheme: M([['M1', `(${x} ${h < 0 ? '+' : '−'} ${Math.abs(h)})${sup(2)} + (${y} ${k < 0 ? '+' : '−'} ${Math.abs(k)})${sup(2)} = ${rr * rr}`], ['A1', `Radius = <strong>${rr}</strong>`]]) });
  }),
  T('MATHS', 'P2', 'remainder', (r) => {
    const p = ri(r, -6, 6), q = ri(r, -9, 9), c = ri(r, -12, 12), a = nz(r, -3, 4);
    const R = a ** 3 + p * a * a + q * a + c;
    return exactQ({ marks: 2, stem: `f(${x}) = ${poly([[1, `${x}${sup(3)}`], [p, `${x}${sup(2)}`], [q, x], [c, '']])}. Use the remainder theorem to find the remainder when f(${x}) is divided by (${x} ${a < 0 ? '+' : '−'} ${Math.abs(a)}).`,
      answers: ansInt(R), scheme: M([['M1', `f(${a}) = (${a})${sup(3)} + ${p}(${a})${sup(2)} + ${q}(${a}) + ${c}`], ['A1', `<strong>${R}</strong>`]]) });
  }),
  T('MATHS', 'P2', 'trap', (r) => {
    const k = ri(r, 1, 9), b = pick(r, [1, 2, 3]), n = pick(r, [4, 5]), h = b / n;
    const f = (t) => Math.sqrt(k + t * t);
    let s = f(0) + f(b); for (let i = 1; i < n; i++) s += 2 * f(i * h);
    const A = h / 2 * s;
    return exactQ({ marks: 4, stem: `Use the trapezium rule with ${n} strips to estimate ∫<sub>0</sub><sup>${b}</sup> √(${k} + ${x}${sup(2)}) d${x}, giving your answer to 3 significant figures.`,
      answers: ansSF(A), scheme: M([['B1', `h = ${sf(h)}`], ['M1', `½h[y₀ + y${'<sub>' + n + '</sub>'} + 2(sum of interior ordinates)]`], ['A1', `≈ <strong>${sf(A)}</strong>`]]) });
  })
];

const P3 = [
  T('MATHS', 'P3', 'chain', (r) => {
    const a = nz(r, -3, 4), b = ri(r, -5, 5), n = ri(r, 2, 5), p = ri(r, -2, 2);
    const d = n * a * (a * p + b) ** (n - 1);
    return exactQ({ marks: 3, stem: `Given ${y} = (${poly([[a, x], [b, '']])})${sup(n)}, find the value of d${y}/d${x} when ${x} = ${p}.`,
      answers: ansInt(d), scheme: M([['M1', `d${y}/d${x} = ${n} × ${a}(${poly([[a, x], [b, '']])})${sup(n - 1)}`], ['A1', `<strong>${d}</strong>`]]) });
  }),
  T('MATHS', 'P3', 'lnderiv', (r) => {
    const a = ri(r, 1, 6), b = ri(r, 1, 9), p = ri(r, 0, 5), f = frac(a, a * p + b);
    return exactQ({ marks: 3, stem: `A curve has equation ${y} = ln(${poly([[a, x], [b, '']])}). Find the exact gradient of the curve at the point where ${x} = ${p}.`,
      answers: ansFrac(f), placeholder: 'Enter exact value...', scheme: M([['M1', `d${y}/d${x} = ${a} / (${poly([[a, x], [b, '']])})`], ['A1', `<strong>${f.text}</strong>`]]) });
  }),
  T('MATHS', 'P3', 'expsolve', (r) => {
    const c = ri(r, 2, 9), k = pick(r, [0.2, 0.3, 0.5, 1, 1.5, 2, 3, -0.5]), N = c * ri(r, 2, 30) + ri(r, 1, 5);
    const v = Math.log(N / c) / k;
    return exactQ({ marks: 3, stem: `Solve ${c}e${sup(`${k}${x}`)} = ${N}, giving your answer to 3 significant figures.`,
      answers: ansSF(v), scheme: M([['M1', `e${sup(`${k}${x}`)} = ${N}/${c}`], ['M1', `${k}${x} = ln(${N}/${c})`], ['A1', `${x} = <strong>${sf(v)}</strong>`]]) });
  }),
  T('MATHS', 'P3', 'rcos', (r) => {
    const [p, q, h] = pick(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]]), s = ri(r, 1, 3), sw = r() < 0.5;
    const a = (sw ? p : q) * s, b = (sw ? q : p) * s, R = h * s, al = Math.atan2(b, a) / DEG;
    return exactQ({ marks: 3, stem: `${a} cos θ + ${b} sin θ can be written as R cos(θ − α), where R &gt; 0 and 0 &lt; α &lt; 90°. Find the value of α in degrees to 1 decimal place.`,
      answers: [...new Set([String(dp(al, 1)), String(dp(al, 2))])], scheme: M([['B1', `R = √(${a}${sup(2)} + ${b}${sup(2)}) = ${R}`], ['M1', `tan α = ${b}/${a}`], ['A1', `α = <strong>${dp(al, 1)}°</strong>`]]) });
  }),
  T('MATHS', 'P3', 'product', (r) => {
    const k = pick(r, [-2, -1, 1, 2, 3, 0.5]), v = (2 + k) * Math.exp(k);
    return exactQ({ marks: 4, stem: `Given ${y} = ${x}${sup(2)}e${sup(`${k}${x}`)}, find the value of d${y}/d${x} when ${x} = 1, giving your answer to 3 significant figures.`,
      answers: ansSF(v), scheme: M([['M1', `Product rule: 2${x}e${sup(`${k}${x}`)} + ${k}${x}${sup(2)}e${sup(`${k}${x}`)}`], ['M1', `At ${x} = 1: (2 + ${k})e${sup(k)}`], ['A1', `<strong>${sf(v)}</strong>`]]) });
  }),
  T('MATHS', 'P3', 'composite', (r) => {
    const a = nz(r, -4, 5), b = ri(r, -8, 8), c = ri(r, -6, 6), p = ri(r, -4, 4), v = a * (p * p + c) + b;
    return exactQ({ marks: 2, stem: `The functions f and g are defined by f(${x}) = ${poly([[a, x], [b, '']])} and g(${x}) = ${poly([[1, `${x}${sup(2)}`], [c, '']])}. Find fg(${p}).`,
      answers: ansInt(v), scheme: M([['M1', `g(${p}) = ${p * p + c}`], ['A1', `f(${p * p + c}) = <strong>${v}</strong>`]]) });
  }),
  T('MATHS', 'P3', 'modulus', (r) => {
    const a = ri(r, 1, 5), b = ri(r, -9, 9), c = ri(r, 1, 12), f = frac(c - b, a);
    return exactQ({ marks: 3, stem: `Find the larger solution of the equation |${poly([[a, x], [b, '']])}| = ${c}.`,
      answers: ansFrac(f), placeholder: 'Enter exact value...', scheme: M([['M1', `${poly([[a, x], [b, '']])} = ${c} or ${poly([[a, x], [b, '']])} = −${c}`], ['A1', `${x} = <strong>${f.text}</strong>`]]) });
  })
];

const P4 = [
  T('MATHS', 'P4', 'binomfrac', (r) => {
    const [p, q] = pick(r, [[-1, 1], [-2, 1], [-3, 1], [1, 2], [-1, 2], [1, 3], [-1, 3], [3, 2], [-3, 2]]), a = nz(r, -4, 4);
    const f = frac(p * (p - q) * a * a, 2 * q * q);
    const n = q === 1 ? String(p) : `${p}/${q}`;
    return exactQ({ marks: 3, stem: `Find the coefficient of ${x}${sup(2)} in the binomial expansion of (1 ${a < 0 ? '−' : '+'} ${Math.abs(a) === 1 ? '' : Math.abs(a)}${x})${sup(n)}, for |${x}| &lt; ${frac(1, Math.abs(a)).text}.`,
      answers: ansFrac(f), placeholder: 'Enter exact value...', scheme: M([['M1', `n(n − 1)/2! × (${a})${sup(2)} with n = ${n}`], ['A1', `<strong>${f.text}</strong>`]]) });
  }),
  T('MATHS', 'P4', 'partial', (r) => {
    const a = ri(r, -5, 5); let b = ri(r, -5, 5); if (b === a) b = a + 2;
    const A = nz(r, -6, 6), B = nz(r, -6, 6), p = A + B, q = A * b + B * a;
    return exactQ({ marks: 3, stem: `(${poly([[p, x], [q, '']])}) / ((${poly([[1, x], [a, '']])})(${poly([[1, x], [b, '']])})) ≡ A/(${poly([[1, x], [a, '']])}) + B/(${poly([[1, x], [b, '']])}). Find the value of A.`,
      answers: ansInt(A), scheme: M([['M1', `${poly([[p, x], [q, '']])} ≡ A(${poly([[1, x], [b, '']])}) + B(${poly([[1, x], [a, '']])})`], ['M1', `Substitute ${x} = ${-a}`], ['A1', `A = <strong>${A}</strong>`]]) });
  }),
  T('MATHS', 'P4', 'byparts', (r) => {
    const k = pick(r, [1, 2, 3, 0.5, -1, -2]), v = Math.exp(k) / k - Math.exp(k) / (k * k) + 1 / (k * k);
    return exactQ({ marks: 5, stem: `Use integration by parts to find ∫<sub>0</sub><sup>1</sup> ${x}e${sup(`${k}${x}`)} d${x}, giving your answer to 3 significant figures.`,
      answers: ansSF(v), scheme: M([['M1', `u = ${x}, dv/d${x} = e${sup(`${k}${x}`)}`], ['A1', `[${x}e${sup(`${k}${x}`)}/${k}] − ∫ e${sup(`${k}${x}`)}/${k} d${x}`], ['M1', 'Apply limits 0 and 1'], ['A1', `<strong>${sf(v)}</strong>`]]) });
  }),
  T('MATHS', 'P4', 'vecangle', (r) => {
    const a = [nz(r, -5, 5), ri(r, -5, 5), ri(r, -5, 5)], b = [ri(r, -5, 5), nz(r, -5, 5), ri(r, -5, 5)];
    const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2], ma = Math.hypot(...a), mb = Math.hypot(...b);
    const ang = Math.acos(dot / (ma * mb)) / DEG;
    return exactQ({ marks: 4, stem: `Find, in degrees to 1 decimal place, the angle between the vectors <strong>a</strong> = ${a[0]}<strong>i</strong> + ${a[1]}<strong>j</strong> + ${a[2]}<strong>k</strong> and <strong>b</strong> = ${b[0]}<strong>i</strong> + ${b[1]}<strong>j</strong> + ${b[2]}<strong>k</strong>.`.replace(/\+ -/g, '− '),
      answers: [...new Set([String(dp(ang, 1)), String(dp(ang, 2))])], scheme: M([['M1', `<strong>a</strong>·<strong>b</strong> = ${dot}`], ['M1', `cos θ = ${dot} / (√${a.reduce((s, v) => s + v * v, 0)} × √${b.reduce((s, v) => s + v * v, 0)})`], ['A1', `θ = <strong>${dp(ang, 1)}°</strong>`]]) });
  }),
  T('MATHS', 'P4', 'param', (r) => {
    const p = ri(r, -5, 5), a = nz(r, -4, 4), q = nz(r, -4, 4), f = frac(3 * a * q, 2);
    return exactQ({ marks: 3, stem: `A curve has parametric equations ${x} = ${em('t')}${sup(2)} ${p < 0 ? '−' : '+'} ${Math.abs(p)}, ${y} = ${a === 1 ? '' : a === -1 ? '−' : a}${em('t')}${sup(3)}. Find the exact value of d${y}/d${x} when ${em('t')} = ${q}.`,
      answers: ansFrac(f), placeholder: 'Enter exact value...', scheme: M([['M1', `d${y}/d${x} = (${3 * a}${em('t')}${sup(2)}) / (2${em('t')})`], ['A1', `<strong>${f.text}</strong>`]]) });
  }),
  T('MATHS', 'P4', 'volume', (r) => {
    const k = ri(r, 1, 8), h = ri(r, 1, 6), f = frac(k * h * h, 2);
    return exactQ({ marks: 4, stem: `The region bounded by the curve ${y} = √(${k}${x}), the ${x}-axis and the line ${x} = ${h} is rotated through 360° about the ${x}-axis. The volume of the solid formed is Nπ. Find the exact value of N.`,
      answers: ansFrac(f), placeholder: 'Enter exact value...', scheme: M([['M1', `V = π∫<sub>0</sub><sup>${h}</sup> ${k}${x} d${x}`], ['A1', `π[${k}${x}${sup(2)}/2] = ${f.text}π`], ['A1', `N = <strong>${f.text}</strong>`]]) });
  }),
  T('MATHS', 'P4', 'implicit', (r) => {
    const a = nz(r, -3, 3), p = nz(r, -4, 4), q = nz(r, -4, 4), c = p * p + q * q + a * p * q;
    if (2 * q + a * p === 0) return null;
    const f = frac(-(2 * p + a * q), 2 * q + a * p);
    return exactQ({ marks: 4, stem: `A curve has equation ${x}${sup(2)} + ${y}${sup(2)} ${a < 0 ? '−' : '+'} ${Math.abs(a) === 1 ? '' : Math.abs(a)}${x}${y} = ${c}. Find the exact value of d${y}/d${x} at the point (${p}, ${q}).`,
      answers: ansFrac(f), placeholder: 'Enter exact value...', scheme: M([['M1', `2${x} + 2${y}(d${y}/d${x}) + ${a}(${y} + ${x} d${y}/d${x}) = 0`], ['M1', `Substitute (${p}, ${q})`], ['A1', `<strong>${f.text}</strong>`]]) });
  })
];

const M1 = [
  T('MATHS', 'M1', 'suvat_s', (r) => {
    const u = ri(r, 0, 15), a = step(r, 0.5, 4, 0.5), t = ri(r, 2, 12), s = u * t + 0.5 * a * t * t;
    return exactQ({ marks: 3, stem: `A car moves along a straight horizontal road with constant acceleration ${a} m s⁻². It passes a point A with speed ${u} m s⁻¹. Find the distance it travels in the next ${t} s.`,
      answers: ansSF(s), scheme: M([['M1', `s = ut + ½at${sup(2)} = ${u}(${t}) + ½(${a})(${t})${sup(2)}`], ['A1', `<strong>${sf(s, 4)}</strong> m`]]) });
  }),
  T('MATHS', 'M1', 'friction', (r) => {
    const m = ri(r, 2, 20), mu = pick(r, [0.1, 0.15, 0.2, 0.25, 0.3, 0.4]), P = Math.ceil(mu * m * G) + ri(r, 3, 40);
    const a = (P - mu * m * G) / m;
    return exactQ({ marks: 4, stem: `A box of mass ${m} kg is pulled along a rough horizontal floor by a horizontal force of ${P} N. The coefficient of friction between the box and the floor is ${mu}. Find the acceleration of the box. (Take g = 9.8 m s⁻²)`,
      answers: ansSF(a), scheme: M([['M1', `R = ${m}g, F = ${mu} × ${m}g = ${sf(mu * m * G)} N`], ['M1', `${P} − ${sf(mu * m * G)} = ${m}a`], ['A1', `a = <strong>${sf(a)}</strong> m s⁻²`]]) });
  }),
  T('MATHS', 'M1', 'coalesce', (r) => {
    const m1 = ri(r, 1, 8), m2 = ri(r, 1, 8), u1 = ri(r, 2, 12), u2 = ri(r, 1, 10), v = (m1 * u1 - m2 * u2) / (m1 + m2);
    return exactQ({ marks: 3, stem: `Particle P of mass ${m1} kg moving with speed ${u1} m s⁻¹ collides directly with particle Q of mass ${m2} kg moving with speed ${u2} m s⁻¹ in the opposite direction. The particles coalesce. Find the velocity of the combined particle in the original direction of P (negative if reversed).`,
      answers: ansSF(v), scheme: M([['M1', `CLM: ${m1}(${u1}) − ${m2}(${u2}) = ${m1 + m2}v`], ['A1', `v = <strong>${sf(v)}</strong> m s⁻¹`]]) });
  }),
  T('MATHS', 'M1', 'rod', (r) => {
    const L = ri(r, 2, 8), Mr = ri(r, 4, 30), m = ri(r, 2, 20), d = step(r, 0.5, L - 0.5, 0.5);
    const RA = G * (Mr * L / 2 + m * (L - d)) / L;
    return exactQ({ marks: 5, stem: `A uniform rod AB of length ${L} m and mass ${Mr} kg rests horizontally on two supports at A and B. A particle of mass ${m} kg is placed on the rod at a point ${d} m from A. Find the magnitude of the reaction at A. (Take g = 9.8 m s⁻²)`,
      answers: ansSF(RA), scheme: M([['M1', 'Take moments about B'], ['A1', `R${'<sub>A</sub>'} × ${L} = ${Mr}g × ${L / 2} + ${m}g × ${L - d}`], ['A1', `R${'<sub>A</sub>'} = <strong>${sf(RA)}</strong> N`]]) });
  }),
  T('MATHS', 'M1', 'vproj', (r) => {
    const u = step(r, 4.9, 29.4, 2.45), H = u * u / (2 * G);
    return exactQ({ marks: 3, stem: `A ball is projected vertically upwards with speed ${u} m s⁻¹. Find the greatest height above the point of projection reached by the ball. (Take g = 9.8 m s⁻²)`,
      answers: ansSF(H), scheme: M([['M1', `v${sup(2)} = u${sup(2)} + 2as ⇒ 0 = ${u}${sup(2)} − 2(9.8)s`], ['A1', `s = <strong>${sf(H)}</strong> m`]]) });
  }),
  T('MATHS', 'M1', 'pulley', (r) => {
    const m2 = ri(r, 1, 8), m1 = m2 + ri(r, 1, 6), Tn = 2 * m1 * m2 * G / (m1 + m2);
    return exactQ({ marks: 5, stem: `Two particles of masses ${m1} kg and ${m2} kg are attached to the ends of a light inextensible string which passes over a smooth fixed pulley. The system is released from rest. Find the tension in the string. (Take g = 9.8 m s⁻²)`,
      answers: ansSF(Tn), scheme: M([['M1', `${m1}g − T = ${m1}a and T − ${m2}g = ${m2}a`], ['A1', `a = ${sf((m1 - m2) * G / (m1 + m2))} m s⁻²`], ['A1', `T = <strong>${sf(Tn)}</strong> N`]]) });
  }),
  T('MATHS', 'M1', 'incline', (r) => {
    const [o, h, lab] = pick(r, [[3, 5, '3/4'], [5, 13, '5/12'], [7, 25, '7/24'], [4, 5, '4/3']]), a = G * o / h;
    return exactQ({ marks: 3, stem: `A particle is released from rest on a smooth plane inclined at angle α to the horizontal, where tan α = ${lab}. Find the acceleration of the particle down the plane. (Take g = 9.8 m s⁻²)`,
      answers: ansSF(a), scheme: M([['B1', `sin α = ${o}/${h}`], ['M1', `a = g sin α = 9.8 × ${o}/${h}`], ['A1', `<strong>${sf(a)}</strong> m s⁻²`]]) , }, );
  }, { variants: 4 })
];

const S1 = [
  T('MATHS', 'S1', 'sd', (r) => {
    const n = ri(r, 10, 40), mean = step(r, 5, 60, 0.5), v = step(r, 2, 40, 0.25);
    const Sx = dp(n * mean, 2), Sxx = dp(n * (v + mean * mean), 2), sd = Math.sqrt(Sxx / n - (Sx / n) ** 2);
    return exactQ({ marks: 3, stem: `For a set of ${n} observations, Σ${x} = ${Sx} and Σ${x}${sup(2)} = ${Sxx}. Find the standard deviation of the observations.`,
      answers: ansSF(sd), scheme: M([['M1', `σ${sup(2)} = ${Sxx}/${n} − (${Sx}/${n})${sup(2)}`], ['A1', `σ = <strong>${sf(sd)}</strong>`]]) });
  }),
  T('MATHS', 'S1', 'normal', (r) => {
    const [z, p] = pick(r, [[0.5, 0.6915], [1, 0.8413], [1.5, 0.9332], [2, 0.9772], [0.25, 0.5987], [1.25, 0.8944], [-0.5, 0.3085], [-1, 0.1587], [-1.5, 0.0668], [0.75, 0.7734]]);
    const mu = ri(r, 20, 200), s = ri(r, 2, 20), xv = mu + z * s;
    return exactQ({ marks: 3, stem: `The random variable X ~ N(${mu}, ${s}${sup(2)}). Find P(X &lt; ${xv}), giving your answer to 4 decimal places.`,
      answers: [String(p)], scheme: M([['M1', `z = (${xv} − ${mu}) / ${s} = ${z}`], ['A1', `P(Z &lt; ${z}) = <strong>${p}</strong>`]]) });
  }),
  T('MATHS', 'S1', 'union', (r) => {
    const a = ri(r, 20, 60), b = ri(r, 15, 55), ab = ri(r, Math.max(1, a + b - 95), Math.min(a, b) - 1), u = (a + b - ab) / 100;
    return exactQ({ marks: 2, stem: `For events A and B, P(A) = ${a / 100}, P(B) = ${b / 100} and P(A ∩ B) = ${ab / 100}. Find P(A ∪ B).`,
      answers: [String(dp(u, 2))], scheme: M([['M1', `P(A ∪ B) = ${a / 100} + ${b / 100} − ${ab / 100}`], ['A1', `<strong>${dp(u, 2)}</strong>`]]) });
  }),
  T('MATHS', 'S1', 'cond', (r) => {
    const b = ri(r, 20, 70), ab = ri(r, 5, b - 2), v = ab / b;
    return exactQ({ marks: 2, stem: `For events A and B, P(B) = ${b / 100} and P(A ∩ B) = ${ab / 100}. Find P(A | B), giving your answer to 3 significant figures.`,
      answers: ansSF(v), scheme: M([['M1', `P(A | B) = ${ab / 100} / ${b / 100}`], ['A1', `<strong>${sf(v)}</strong>`]]) });
  }),
  T('MATHS', 'S1', 'ex', (r) => {
    const ps = [ri(r, 1, 4), ri(r, 1, 4), ri(r, 1, 4)]; const last = 10 - ps.reduce((s, v) => s + v, 0); if (last < 1) return null; ps.push(last);
    const xs = [ri(r, 0, 2), ri(r, 3, 4), ri(r, 5, 6), ri(r, 7, 9)];
    const E = xs.reduce((s, v, i) => s + v * ps[i] / 10, 0), E2 = xs.reduce((s, v, i) => s + v * v * ps[i] / 10, 0), Var = E2 - E * E;
    const tbl = `<table class="q-table"><tr><td>${em('x')}</td>${xs.map(v => `<td>${v}</td>`).join('')}</tr><tr><td>P(X = ${em('x')})</td>${ps.map(v => `<td>${v / 10}</td>`).join('')}</tr></table>`;
    return exactQ({ marks: 4, stem: `The discrete random variable X has the probability distribution shown.${tbl}Find Var(X).`,
      answers: ansSF(Var), scheme: M([['M1', `E(X) = ${dp(E, 2)}`], ['M1', `E(X${sup(2)}) = ${dp(E2, 2)}`], ['A1', `Var(X) = ${dp(E2, 2)} − ${dp(E, 2)}${sup(2)} = <strong>${sf(Var)}</strong>`]]) });
  }),
  T('MATHS', 'S1', 'linear', (r) => {
    const E = step(r, 1, 12, 0.5), V = step(r, 0.5, 6, 0.5), a = nz(r, -5, 6), b = ri(r, -10, 10), v = a * a * V;
    return exactQ({ marks: 2, stem: `The random variable X has E(X) = ${E} and Var(X) = ${V}. Find Var(${a}X ${b < 0 ? '−' : '+'} ${Math.abs(b)}).`,
      answers: ansSF(v), scheme: M([['M1', `Var(aX + b) = a${sup(2)}Var(X) = (${a})${sup(2)} × ${V}`], ['A1', `<strong>${sf(v, 4)}</strong>`]]) });
  }),
  T('MATHS', 'S1', 'pmcc', (r) => {
    const Sxx = ri(r, 40, 900), Syy = ri(r, 40, 900), rho = (r() * 1.8 - 0.9), Sxy = dp(rho * Math.sqrt(Sxx * Syy), 1), v = Sxy / Math.sqrt(Sxx * Syy);
    return exactQ({ marks: 2, stem: `For a set of bivariate data, S${'<sub>xx</sub>'} = ${Sxx}, S${'<sub>yy</sub>'} = ${Syy} and S${'<sub>xy</sub>'} = ${Sxy}. Calculate the product moment correlation coefficient, to 3 significant figures.`,
      answers: ansSF(v), scheme: M([['M1', `r = ${Sxy} / √(${Sxx} × ${Syy})`], ['A1', `r = <strong>${sf(v)}</strong>`]]) });
  }),
  T('MATHS', 'S1', 'regress', (r) => {
    const Sxx = ri(r, 30, 400), b = step(r, -3, 4, 0.05) || 0.5, Sxy = dp(b * Sxx, 2), xb = step(r, 2, 30, 0.5), yb = step(r, 5, 80, 0.5);
    const bb = Sxy / Sxx, a = yb - bb * xb;
    return exactQ({ marks: 4, stem: `For bivariate data, S${'<sub>xx</sub>'} = ${Sxx}, S${'<sub>xy</sub>'} = ${Sxy}, x̄ = ${xb} and ȳ = ${yb}. The regression line of ${y} on ${x} is ${y} = a + b${x}. Find the value of a to 3 significant figures.`,
      answers: ansSF(a), scheme: M([['M1', `b = ${Sxy}/${Sxx} = ${sf(bb, 4)}`], ['M1', `a = ${yb} − (${sf(bb, 4)})(${xb})`], ['A1', `a = <strong>${sf(a)}</strong>`]]) });
  })
];

function mstWeight(w) {
  const n = w.length, edges = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) edges.push([w[i][j], i, j]);
  edges.sort((a, b) => a[0] - b[0]);
  const par = [...Array(n).keys()], find = (v) => (par[v] === v ? v : (par[v] = find(par[v])));
  let total = 0;
  for (const [wt, i, j] of edges) { const a = find(i), b = find(j); if (a !== b) { par[a] = b; total += wt; } }
  return total;
}

const D1 = [
  T('MATHS', 'D1', 'binlb', (r) => {
    const cap = pick(r, [10, 12, 15, 20, 25]), items = Array.from({ length: ri(r, 8, 12) }, () => ri(r, 1, cap - 1)), sum = items.reduce((s, v) => s + v, 0);
    return exactQ({ marks: 2, stem: `The following items are to be packed into bins of capacity ${cap}: ${items.join(', ')}. Calculate a lower bound for the number of bins required.`,
      answers: ansInt(Math.ceil(sum / cap)), scheme: M([['M1', `Total = ${sum}; ${sum} ÷ ${cap} = ${sf(sum / cap)}`], ['A1', `Lower bound = <strong>${Math.ceil(sum / cap)}</strong>`]]) });
  }),
  T('MATHS', 'D1', 'binsearch', (r) => {
    const n = ri(r, 9, 2000), k = Math.ceil(Math.log2(n + 1));
    return exactQ({ marks: 2, stem: `A binary search is to be performed on an ordered list of ${n} names. Find the maximum number of iterations needed to locate a name.`,
      answers: ansInt(k), scheme: M([['M1', `Smallest k with 2${sup('k')} &gt; ${n}`], ['A1', `<strong>${k}</strong>`]]) });
  }),
  T('MATHS', 'D1', 'route', (r) => {
    const W = ri(r, 80, 400), a = ri(r, 8, 40), b = ri(r, 8, 40), c = ri(r, 8, 40), mn = Math.min(a, b, c);
    return exactQ({ marks: 3, stem: `A network has total weight ${W}. Its odd vertices are A, B, C and D. The shortest distances for the possible pairings are AB + CD = ${a}, AC + BD = ${b} and AD + BC = ${c}. Find the length of the shortest route that traverses every arc and returns to its start.`,
      answers: ansInt(W + mn), scheme: M([['M1', 'Consider all three pairings'], ['A1', `Least pairing = ${mn}`], ['A1', `Route = ${W} + ${mn} = <strong>${W + mn}</strong>`]]) });
  }),
  T('MATHS', 'D1', 'workers', (r) => {
    const durs = Array.from({ length: ri(r, 8, 12) }, () => ri(r, 1, 9)), total = durs.reduce((s, v) => s + v, 0), cp = ri(r, Math.ceil(total / 4), Math.ceil(total / 2));
    return exactQ({ marks: 2, stem: `A project has activities with durations (in days) ${durs.join(', ')}. The length of the critical path is ${cp} days. Calculate a lower bound for the number of workers needed to complete the project in the minimum time.`,
      answers: ansInt(Math.ceil(total / cp)), scheme: M([['M1', `${total} ÷ ${cp} = ${sf(total / cp)}`], ['A1', `<strong>${Math.ceil(total / cp)}</strong> workers`]]) });
  }),
  T('MATHS', 'D1', 'lp', (r) => {
    const a = ri(r, 1, 9), b = ri(r, 1, 9), pts = [[0, ri(r, 3, 12)], [ri(r, 2, 6), ri(r, 6, 14)], [ri(r, 7, 12), ri(r, 2, 6)], [ri(r, 10, 16), 0]];
    const vals = pts.map(([px, py]) => a * px + b * py), best = Math.max(...vals);
    return exactQ({ marks: 3, stem: `The feasible region of a linear programming problem has vertices ${pts.map(p => `(${p[0]}, ${p[1]})`).join(', ')} and (0, 0). Find the maximum value of P = ${a}${x} + ${b}${y}.`,
      answers: ansInt(best), scheme: M([['M1', 'Evaluate P at each vertex'], ['A1', vals.join(', ')], ['A1', `Max P = <strong>${best}</strong>`]]) });
  }),
  T('MATHS', 'D1', 'mst', (r) => {
    const L = ['A', 'B', 'C', 'D', 'E'], w = L.map(() => L.map(() => 0));
    for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) w[i][j] = w[j][i] = ri(r, 3, 30);
    const tbl = `<table class="q-table"><tr><td></td>${L.map(l => `<td><strong>${l}</strong></td>`).join('')}</tr>${w.map((row, i) => `<tr><td><strong>${L[i]}</strong></td>${row.map((v, j) => `<td>${i === j ? '—' : v}</td>`).join('')}</tr>`).join('')}</table>`;
    const tot = mstWeight(w);
    return exactQ({ marks: 4, stem: `The table shows the distances between five towns.${tbl}Use Prim's algorithm, starting at A, to find a minimum spanning tree. State its total weight.`,
      answers: ansInt(tot), scheme: M([['M1', 'Select the shortest arc joining a new vertex at each stage'], ['A1', 'Four arcs selected, no cycles'], ['A1', `Total weight = <strong>${tot}</strong>`]]) });
  })
];

const FP1 = [
  T('FURTHER_MATHS', 'FP1', 'arg', (r) => {
    const a = nz(r, -8, 8), b = nz(r, -8, 8), v = Math.atan2(b, a);
    return exactQ({ marks: 2, stem: `Given z = ${a} ${b < 0 ? '−' : '+'} ${Math.abs(b)}i, find arg z in radians to 3 significant figures, where −π &lt; arg z ≤ π.`,
      answers: ansSF(v), scheme: M([['M1', `tan${sup('−1')}(${Math.abs(b)}/${Math.abs(a)}) adjusted for the quadrant`], ['A1', `arg z = <strong>${sf(v)}</strong>`]]) });
  }),
  T('FURTHER_MATHS', 'FP1', 'sumsq', (r) => {
    const m = ri(r, 5, 20), n = m + ri(r, 5, 25), S = (k) => k * (k + 1) * (2 * k + 1) / 6, v = S(n) - S(m - 1);
    return exactQ({ marks: 3, stem: `Using the standard result for Σ r${sup(2)}, find the value of Σ<sub>r=${m}</sub><sup>${n}</sup> r${sup(2)}.`,
      answers: ansInt(v), scheme: M([['M1', `Σ<sub>1</sub><sup>${n}</sup> − Σ<sub>1</sub><sup>${m - 1}</sup>`], ['M1', `${S(n)} − ${S(m - 1)}`], ['A1', `<strong>${v}</strong>`]]) });
  }),
  T('FURTHER_MATHS', 'FP1', 'roots', (r) => {
    const a = ri(r, 1, 5), b = nz(r, -9, 9), c = nz(r, -9, 9), f = frac(b * b - 2 * a * c, a * a);
    return exactQ({ marks: 3, stem: `The roots of the equation ${poly([[a, `${x}${sup(2)}`], [b, x], [c, '']])} = 0 are α and β. Without solving the equation, find the exact value of α${sup(2)} + β${sup(2)}.`,
      answers: ansFrac(f), placeholder: 'Enter exact value...', scheme: M([['B1', `α + β = ${frac(-b, a).text}, αβ = ${frac(c, a).text}`], ['M1', 'α² + β² = (α + β)² − 2αβ'], ['A1', `<strong>${f.text}</strong>`]]) });
  }),
  T('FURTHER_MATHS', 'FP1', 'det', (r) => {
    const m = [nz(r, -6, 6), ri(r, -6, 6), ri(r, -6, 6), nz(r, -6, 6)], d = m[0] * m[3] - m[1] * m[2]; if (d === 0) return null;
    const A = ri(r, 2, 15), v = Math.abs(d) * A;
    return exactQ({ marks: 3, stem: `A triangle T of area ${A} cm² is transformed by the matrix (${m[0]} ${m[1]}; ${m[2]} ${m[3]}) to give triangle T′. Find the area of T′ in cm².`,
      answers: ansInt(v), scheme: M([['M1', `det = (${m[0]})(${m[3]}) − (${m[1]})(${m[2]}) = ${d}`], ['A1', `Area = |${d}| × ${A} = <strong>${v}</strong>`]]) });
  }),
  T('FURTHER_MATHS', 'FP1', 'parabola', (r) => {
    const a = ri(r, 1, 6), q = 2 * a * ri(r, 1, 5), px = q * q / (4 * a), dist = px + a;
    return exactQ({ marks: 3, stem: `The point P lies on the parabola ${y}${sup(2)} = ${4 * a}${x} and has ${y}-coordinate ${q}. Find the distance from P to the focus of the parabola.`,
      answers: ansInt(dist), scheme: M([['B1', `Focus (${a}, 0)`], ['M1', `${x} = ${q}${sup(2)}/${4 * a} = ${px}`], ['A1', `Distance = ${px} + ${a} = <strong>${dist}</strong>`]]) });
  }),
  T('FURTHER_MATHS', 'FP1', 'newton', (r) => {
    const p = ri(r, 1, 6), q = ri(r, 3, 30), x0 = step(r, 1, 3.5, 0.5), f = x0 ** 3 + p * x0 - q, fd = 3 * x0 * x0 + p, x1 = x0 - f / fd;
    return exactQ({ marks: 4, stem: `f(${x}) = ${x}${sup(3)} + ${p}${x} − ${q}. Using ${x}${sub0()} = ${x0} as a first approximation, apply the Newton–Raphson process once to find a second approximation to a root of f(${x}) = 0, giving your answer to 3 significant figures.`,
      answers: ansSF(x1), scheme: M([['M1', `f′(${x}) = 3${x}${sup(2)} + ${p}`], ['M1', `${x}₁ = ${x0} − (${sf(f, 4)}) / (${sf(fd, 4)})`], ['A1', `<strong>${sf(x1)}</strong>`]]) });
  }),
  T('FURTHER_MATHS', 'FP1', 'mod', (r) => {
    const [a, b, c] = pick(r, [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [1, 0, 1]]), [p, q, s] = pick(r, [[3, 4, 5], [5, 12, 13], [0, 2, 2], [7, 24, 25]]);
    return exactQ({ marks: 2, stem: `z${'<sub>1</sub>'} = ${a} + ${b}i and z${'<sub>2</sub>'} = ${p} − ${q}i. Find |z${'<sub>1</sub>'}z${'<sub>2</sub>'}|.`,
      answers: ansInt(c * s), scheme: M([['M1', `|z₁z₂| = |z₁||z₂| = ${c} × ${s}`], ['A1', `<strong>${c * s}</strong>`]]) });
  }, { variants: 20 })
];

function sub0() { return '<sub>0</sub>'; }

const FP2 = [
  T('FURTHER_MATHS', 'FP2', 'differences', (r) => {
    const k = ri(r, 0, 3), n = ri(r, 10, 60), f = frac(n, (k + 1) * (n + k + 1));
    return exactQ({ marks: 3, stem: `Use the method of differences to find the exact value of Σ<sub>r=1</sub><sup>${n}</sup> 1 / ((r + ${k})(r + ${k + 1})).`.replace('(r + 0)', 'r'),
      answers: ansFrac(f), placeholder: 'Enter exact value...', scheme: M([['M1', `1/((r + ${k})(r + ${k + 1})) = 1/(r + ${k}) − 1/(r + ${k + 1})`], ['M1', `Sum = 1/${k + 1} − 1/${n + k + 1}`], ['A1', `<strong>${f.text}</strong>`]]) });
  }),
  T('FURTHER_MATHS', 'FP2', 'demoivre', (r) => {
    const n = ri(r, 3, 12), re = Math.round(Math.SQRT2 ** n * Math.cos(n * Math.PI / 4));
    return exactQ({ marks: 4, stem: `Use de Moivre's theorem to find the real part of (1 + i)${sup(n)}.`,
      answers: ansInt(re), scheme: M([['M1', '1 + i = √2(cos π/4 + i sin π/4)'], ['M1', `(1 + i)${sup(n)} = 2${sup(`${n}/2`)}(cos ${n}π/4 + i sin ${n}π/4)`], ['A1', `Re = <strong>${re}</strong>`]]) });
  }, { variants: 10 }),
  T('FURTHER_MATHS', 'FP2', 'maclaurin', (r) => {
    const k = nz(r, -5, 5), kind = pick(r, ['exp3', 'ln2', 'cos2', 'sin3']);
    const map = { exp3: [`e${sup(`${k}${x}`)}`, 3, frac(k ** 3, 6)], ln2: [`ln(1 ${k < 0 ? '−' : '+'} ${Math.abs(k)}${x})`, 2, frac(-(k * k), 2)], cos2: [`cos ${k}${x}`, 2, frac(-(k * k), 2)], sin3: [`sin ${k}${x}`, 3, frac(-(k ** 3), 6)] };
    const [fn, p, f] = map[kind];
    return exactQ({ marks: 3, stem: `Find the coefficient of ${x}${sup(p)} in the Maclaurin series expansion of ${fn}.`,
      answers: ansFrac(f), placeholder: 'Enter exact value...', scheme: M([['M1', 'Use the standard series with ' + x + ' replaced'], ['A1', `<strong>${f.text}</strong>`]]) });
  }),
  T('FURTHER_MATHS', 'FP2', 'ifactor', (r) => {
    const k = ri(r, 1, 4), c = ri(r, 2, 20), xv = step(r, 0.2, 2, 0.1), v = (c / k) * (1 - Math.exp(-k * xv));
    return exactQ({ marks: 5, stem: `Given that d${y}/d${x} + ${k}${y} = ${c} and ${y} = 0 when ${x} = 0, find the value of ${y} when ${x} = ${xv}, giving your answer to 3 significant figures.`,
      answers: ansSF(v), scheme: M([['M1', `Integrating factor e${sup(`${k}${x}`)}`], ['A1', `${y} = ${frac(c, k).text}(1 − e${sup(`−${k}${x}`)})`], ['A1', `<strong>${sf(v)}</strong>`]]) });
  }),
  T('FURTHER_MATHS', 'FP2', 'aux', (r) => {
    const m1 = ri(r, -6, 6); let m2 = ri(r, -6, 6); if (m2 === m1) m2 = m1 - 3;
    const b = -(m1 + m2), c = m1 * m2, hi = Math.max(m1, m2);
    return exactQ({ marks: 3, stem: `The general solution of d${sup(2)}${y}/d${x}${sup(2)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} d${y}/d${x} ${c < 0 ? '−' : '+'} ${Math.abs(c)}${y} = 0 is ${y} = Ae${sup(`p${x}`)} + Be${sup(`q${x}`)}, where p &gt; q. Find p.`,
      answers: ansInt(hi), scheme: M([['M1', `Auxiliary equation m${sup(2)} ${b < 0 ? '−' : '+'} ${Math.abs(b)}m ${c < 0 ? '−' : '+'} ${Math.abs(c)} = 0`], ['A1', `m = ${m1}, ${m2}; p = <strong>${hi}</strong>`]]) });
  }),
  T('FURTHER_MATHS', 'FP2', 'polar', (r) => {
    const a = ri(r, 1, 8), f = frac(3 * a * a, 2);
    return exactQ({ marks: 5, stem: `The curve C has polar equation r = ${a}(1 + cos θ), 0 ≤ θ &lt; 2π. The area enclosed by C is Nπ. Find the exact value of N.`,
      answers: ansFrac(f), placeholder: 'Enter exact value...', scheme: M([['M1', `A = ½∫ ${a * a}(1 + cos θ)${sup(2)} dθ`], ['M1', 'Use cos²θ = ½(1 + cos 2θ)'], ['A1', `A = ${f.text}π`]]) });
  }, { variants: 8 })
];

const FP3 = [
  T('FURTHER_MATHS', 'FP3', 'cosh', (r) => {
    const k = ri(r, 2, 12), useSinh = r() < 0.5, f = frac(useSinh ? k * k - 1 : k * k + 1, 2 * k);
    return exactQ({ marks: 2, stem: `Find the exact value of ${useSinh ? 'sinh' : 'cosh'}(ln ${k}).`,
      answers: ansFrac(f), placeholder: 'Enter exact value...', scheme: M([['M1', `½(${k} ${useSinh ? '−' : '+'} 1/${k})`], ['A1', `<strong>${f.text}</strong>`]]) });
  }, { variants: 22 }),
  T('FURTHER_MATHS', 'FP3', 'ellipse', (r) => {
    const a = ri(r, 3, 12), b = ri(r, 1, a - 1), e = Math.sqrt(1 - (b * b) / (a * a));
    return exactQ({ marks: 3, stem: `The ellipse E has equation ${x}${sup(2)}/${a * a} + ${y}${sup(2)}/${b * b} = 1. Find the eccentricity of E, to 3 significant figures.`,
      answers: ansSF(e), scheme: M([['M1', `b${sup(2)} = a${sup(2)}(1 − e${sup(2)}) ⇒ ${b * b} = ${a * a}(1 − e${sup(2)})`], ['A1', `e = <strong>${sf(e)}</strong>`]]) });
  }),
  T('FURTHER_MATHS', 'FP3', 'det3', (r) => {
    const m = Array.from({ length: 9 }, () => ri(r, -4, 5));
    const d = m[0] * (m[4] * m[8] - m[5] * m[7]) - m[1] * (m[3] * m[8] - m[5] * m[6]) + m[2] * (m[3] * m[7] - m[4] * m[6]);
    return exactQ({ marks: 3, stem: `Find the determinant of the matrix (${m.slice(0, 3).join(' ')}; ${m.slice(3, 6).join(' ')}; ${m.slice(6).join(' ')}).`,
      answers: ansInt(d), scheme: M([['M1', 'Expand along the first row'], ['A1', `<strong>${d}</strong>`]]) });
  }),
  T('FURTHER_MATHS', 'FP3', 'plane', (r) => {
    const [n, L] = pick(r, [[[1, 2, 2], 3], [[2, 3, 6], 7], [[1, 4, 8], 9], [[4, 4, 7], 9], [[2, 6, 9], 11], [[2, 1, 2], 3]]);
    const d = ri(r, -20, 20), p = [ri(r, -6, 6), ri(r, -6, 6), ri(r, -6, 6)], num = Math.abs(n[0] * p[0] + n[1] * p[1] + n[2] * p[2] - d), f = frac(num, L);
    return exactQ({ marks: 4, stem: `Find the exact perpendicular distance from the point (${p.join(', ')}) to the plane with equation ${n[0]}${x} + ${n[1]}${y} + ${n[2]}${em('z')} = ${d}.`,
      answers: ansFrac(f), placeholder: 'Enter exact value...', scheme: M([['M1', `|${n[0]}(${p[0]}) + ${n[1]}(${p[1]}) + ${n[2]}(${p[2]}) − ${d}| / √(${n[0] ** 2} + ${n[1] ** 2} + ${n[2] ** 2})`], ['A1', `<strong>${f.text}</strong>`]]) });
  }),
  T('FURTHER_MATHS', 'FP3', 'arclen', (r) => {
    const k = step(r, 0.5, 3, 0.1), v = Math.sinh(k);
    return exactQ({ marks: 4, stem: `Find the length of the arc of the curve ${y} = cosh ${x} from ${x} = 0 to ${x} = ${k}, giving your answer to 3 significant figures.`,
      answers: ansSF(v), scheme: M([['M1', `s = ∫ √(1 + sinh${sup(2)}${x}) d${x} = ∫ cosh ${x} d${x}`], ['A1', `s = sinh ${k} = <strong>${sf(v)}</strong>`]]) });
  }),
  T('FURTHER_MATHS', 'FP3', 'arctan', (r) => {
    const a = ri(r, 1, 9), p = ri(r, -6, 6), f = frac(a, a * a + p * p);
    return exactQ({ marks: 3, stem: `Given ${y} = arctan(${x}/${a}), find the exact value of d${y}/d${x} when ${x} = ${p}.`,
      answers: ansFrac(f), placeholder: 'Enter exact value...', scheme: M([['M1', `d${y}/d${x} = ${a} / (${a * a} + ${x}${sup(2)})`], ['A1', `<strong>${f.text}</strong>`]]) });
  }),
  T('FURTHER_MATHS', 'FP3', 'cross', (r) => {
    const a = [ri(r, -5, 5), ri(r, -5, 5), nz(r, -5, 5)], b = [nz(r, -5, 5), ri(r, -5, 5), ri(r, -5, 5)];
    const c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mag = Math.hypot(...c); if (mag === 0) return null;
    return exactQ({ marks: 3, stem: `Find, to 3 significant figures, the area of the parallelogram with sides given by the vectors (${a.join(', ')}) and (${b.join(', ')}).`,
      answers: ansSF(mag), scheme: M([['M1', `<strong>a</strong> × <strong>b</strong> = (${c.join(', ')})`], ['A1', `Area = <strong>${sf(mag)}</strong>`]]) });
  })
];

export default [...P1, ...P2, ...P3, ...P4, ...M1, ...S1, ...D1, ...FP1, ...FP2, ...FP3];
// Keep helpers referenced for tree-shaking linters.
void gcd;
