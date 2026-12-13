const W = 340, H = 262, L = 46, R = 70, T = 16, B = 48;
const PW = W - L - R, PH = H - T - B;

const fmt = (v) => (Number.isInteger(v) ? String(v) : String(Math.round(v * 100) / 100));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Draws an exam-style economics diagram. Lines are y = c + m·x in data units and are clipped to the axes.
// guides: dashed drop lines to a point, labelled on each axis. shade: polygon in data units.
export function econDiagram({ title, xLabel, yLabel, xMax, yMax, lines = [], guides = [], shade = null, description }) {
  const sx = (x) => L + (x / xMax) * PW;
  const sy = (y) => T + PH - (y / yMax) * PH;
  const parts = [];

  if (shade) {
    parts.push(`<polygon points="${shade.map(([x, y]) => `${sx(x).toFixed(1)},${sy(y).toFixed(1)}`).join(' ')}" fill="currentColor" opacity="0.14"/>`);
  }

  // Staggers x-axis labels onto a second row when two ticks sit too close together.
  const xRow = new Map();
  let lastX = -Infinity, lastRow = 1;
  [...guides].filter((g) => g.x != null && g.xText).sort((a, b) => a.x - b.x).forEach((g) => {
    const px = sx(g.x);
    lastRow = px - lastX < 32 && lastRow === 0 ? 1 : 0;
    xRow.set(g, lastRow);
    lastX = px;
  });

  for (const g of guides) {
    const px = sx(g.x ?? 0), py = sy(g.y ?? 0);
    if (g.y != null) {
      parts.push(`<line x1="${L}" y1="${py}" x2="${g.x != null ? px : L + PW}" y2="${py}" stroke="currentColor" stroke-dasharray="4 3" opacity="0.6"/>`);
      if (g.yText) parts.push(`<text x="${L - 6}" y="${py + 4}" text-anchor="end" font-size="11">${esc(g.yText)}</text>`);
    }
    if (g.x != null) {
      parts.push(`<line x1="${px}" y1="${T + PH}" x2="${px}" y2="${g.y != null ? py : T}" stroke="currentColor" stroke-dasharray="4 3" opacity="0.6"/>`);
      if (g.xText) parts.push(`<text x="${px}" y="${T + PH + 14 + (xRow.get(g) || 0) * 13}" text-anchor="middle" font-size="11">${esc(g.xText)}</text>`);
    }
  }

  for (const ln of lines) {
    const pts = [];
    const push = (x, y) => { if (x >= -1e-9 && x <= xMax + 1e-9 && y >= -1e-9 && y <= yMax + 1e-9) pts.push([x, y]); };
    push(0, ln.c);
    push(xMax, ln.c + ln.m * xMax);
    if (ln.m !== 0) { push(-ln.c / ln.m, 0); push((yMax - ln.c) / ln.m, yMax); }
    if (ln.vertical != null) { pts.length = 0; pts.push([ln.vertical, 0], [ln.vertical, yMax]); }
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    if (pts.length < 2) continue;
    const [a, b] = [pts[0], pts[pts.length - 1]];
    parts.push(`<line x1="${sx(a[0]).toFixed(1)}" y1="${sy(a[1]).toFixed(1)}" x2="${sx(b[0]).toFixed(1)}" y2="${sy(b[1]).toFixed(1)}" stroke="currentColor" stroke-width="${ln.bold ? 2.4 : 1.8}"${ln.dashed ? ' stroke-dasharray="6 4"' : ''}/>`);
    const onAxis = b[1] < yMax * 0.04;
    parts.push(`<text x="${(sx(b[0]) + (onAxis ? 2 : 5)).toFixed(1)}" y="${(sy(b[1]) + (onAxis ? -7 : 4)).toFixed(1)}" font-size="11" font-weight="600">${esc(ln.label)}</text>`);
  }

  const axes = `<line x1="${L}" y1="${T}" x2="${L}" y2="${T + PH}" stroke="currentColor" stroke-width="1.5"/>`
    + `<line x1="${L}" y1="${T + PH}" x2="${L + PW}" y2="${T + PH}" stroke="currentColor" stroke-width="1.5"/>`
    + `<text x="${L - 8}" y="${T - 4}" font-size="11" font-weight="600">${esc(yLabel)}</text>`
    + `<text x="${L + PW + R - 4}" y="${T + PH + 40}" text-anchor="end" font-size="11" font-weight="600">${esc(xLabel)}</text>`
    + `<text x="${L - 6}" y="${T + PH + 14}" text-anchor="end" font-size="11">0</text>`;

  return `<figure class="q-figure"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(description)}" font-family="inherit" fill="currentColor"><title>${esc(title)}</title>${axes}${parts.join('')}</svg><figcaption>${esc(title)}</figcaption></figure>`;
}

export { fmt as fmtNum };
