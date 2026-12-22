// Charts for the portfolio page: the efficient frontier and the out-of-sample growth of $1.
import { C, reduce, el, text, onView, tooltip, svgPoint } from './svg-kit';

interface Pt { r: number; sd: number }
interface PortfolioData {
  rf: number;
  assets: { id: string; r: number; sd: number; beta: number }[];
  frontier: Pt[];
  minVar: Pt & { w: number[] };
  tangency: Pt & { w: number[] };
  target8: { withRf: Pt; riskyOnly: Pt };
  growth: { d: string; tangency: number; equal: number; market: number }[];
}

const SECTORS = ['XOI', 'XCI', 'XBD', 'BTK'];
const NAMES: Record<string, string> = { GSPC: 'S&P 500', XOI: 'Oil & gas', XCI: 'Computers', XBD: 'Broker-dealers', BTK: 'Biotech' };
const pct = (x: number, d = 1) => `${(x * 100).toFixed(d)}%`;
const weights = (w: number[]) => SECTORS.map((s, i) => `${s} ${w[i] < 0 ? '−' : ''}${Math.abs(w[i] * 100).toFixed(0)}%`).join(' · ');

function drawIn(path: SVGPathElement, delay = 0) {
  if (reduce) return;
  const len = path.getTotalLength();
  path.style.strokeDasharray = `${len}`;
  path.style.strokeDashoffset = `${len}`;
  path.style.transition = `stroke-dashoffset 1.6s cubic-bezier(.2,.7,.2,1) ${delay}s`;
}

/* ---------- 1. efficient frontier ---------- */
function frontier(d: PortfolioData) {
  const svg = document.getElementById('frontier-svg') as unknown as SVGSVGElement;
  const fig = document.getElementById('frontier-fig')!;
  const tip = tooltip(document.getElementById('frontier-tip')!, fig);
  const W = 720, H = 400, m = { l: 52, r: 20, t: 14, b: 44 };
  const X1 = 0.4, Y1 = 0.3;
  const sx = (v: number) => m.l + (v / X1) * (W - m.l - m.r);
  const sy = (v: number) => H - m.b - (v / Y1) * (H - m.t - m.b);

  for (let v = 0; v <= Y1 + 1e-9; v += 0.05) {
    el('line', { x1: m.l, x2: W - m.r, y1: sy(v), y2: sy(v), stroke: C.line }, svg);
    text(svg, m.l - 8, sy(v) + 4, pct(v, 0), { 'text-anchor': 'end' });
  }
  for (let v = 0; v <= X1 + 1e-9; v += 0.05) text(svg, sx(v), H - m.b + 18, pct(v, 0), { 'text-anchor': 'middle' });
  text(svg, (m.l + W - m.r) / 2, H - 4, 'Annual volatility', { 'text-anchor': 'middle', fill: C.ink });
  text(svg, 12, (m.t + H - m.b) / 2, 'Expected return', { 'text-anchor': 'middle', fill: C.ink, transform: `rotate(-90 12 ${(m.t + H - m.b) / 2})` });

  const clipId = 'frontier-clip';
  const defs = el('defs', {}, svg);
  el('rect', { x: m.l, y: m.t, width: W - m.l - m.r, height: H - m.t - m.b }, el('clipPath', { id: clipId }, defs));
  const plot = el('g', { 'clip-path': `url(#${clipId})` }, svg);

  const line = (pts: Pt[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${sx(p.sd).toFixed(1)},${sy(p.r).toFixed(1)}`).join('');
  const mv = d.minVar;
  const upper = [mv, ...d.frontier.filter((p) => p.r > mv.r)];
  const lower = [...d.frontier.filter((p) => p.r < mv.r), mv];
  const calEnd = { sd: X1, r: d.rf + ((d.tangency.r - d.rf) / d.tangency.sd) * X1 };
  const cal = el('path', { d: line([{ sd: 0, r: d.rf }, calEnd]), fill: 'none', stroke: C.second, 'stroke-width': 1.8, 'stroke-dasharray': '7 5', style: `opacity:${reduce ? 1 : 0};transition:opacity .8s ease 1s` }, plot);
  const lo = el('path', { d: line(lower), fill: 'none', stroke: C.accent, 'stroke-width': 2, 'stroke-dasharray': '5 5', style: `opacity:${reduce ? 1 : 0};transition:opacity .8s ease .9s` }, plot);
  const up = el('path', { d: line(upper), fill: 'none', stroke: C.accent, 'stroke-width': 2.6, 'stroke-linecap': 'round' }, plot);
  drawIn(up);

  type Mark = { p: Pt; label: string; tip: string; shape: 'dot' | 'diamond' | 'ring'; color: string; dx?: number; dy?: number; anchor?: string };
  const mk = d.assets.find((a) => a.id === 'GSPC')!;
  const sharpe = (p: Pt) => ((p.r - d.rf) / p.sd).toFixed(2);
  const marks: Mark[] = [
    ...d.assets.filter((a) => a.id !== 'GSPC').map((a) => ({ p: a, label: a.id, shape: 'dot' as const, color: C.muted, tip: `<b>${NAMES[a.id]} (${a.id})</b><br>Return ${pct(a.r)} · volatility ${pct(a.sd)}<br>Sharpe ratio ${sharpe(a)}` })),
    { p: mk, label: 'S&P 500', shape: 'dot', color: C.ink, tip: `<b>S&amp;P 500 (market)</b><br>Return ${pct(mk.r)} · volatility ${pct(mk.sd)}<br>Sharpe ratio ${sharpe(mk)}`, dx: -10, anchor: 'end' },
    { p: { sd: 0, r: d.rf }, label: 'Risk-free 4%', shape: 'dot', color: C.ink, tip: '<b>Risk-free asset</b><br>4% a year, no volatility', dy: 20 },
    { p: mv, label: 'Minimum variance', shape: 'diamond', color: C.accent, tip: `<b>Minimum-variance portfolio</b><br>Return ${pct(mv.r)} · volatility ${pct(mv.sd)}<br>${weights(mv.w)}`, dx: -12, anchor: 'end' },
    { p: d.tangency, label: 'Tangency', shape: 'diamond', color: C.accent, tip: `<b>Tangency portfolio</b><br>Return ${pct(d.tangency.r)} · volatility ${pct(d.tangency.sd)} · Sharpe ${sharpe(d.tangency)}<br>${weights(d.tangency.w)}`, dx: -12, dy: -8, anchor: 'end' },
    { p: d.target8.withRf, label: '8% with risk-free', shape: 'diamond', color: C.second, tip: `<b>8% target, with the risk-free asset</b><br>Volatility ${pct(d.target8.withRf.sd)} (tangency fund + cash)`, dy: 20 },
    { p: d.target8.riskyOnly, label: '8% sectors only', shape: 'ring', color: C.accent, tip: `<b>8% target, sectors only</b><br>Volatility ${pct(d.target8.riskyOnly.sd)}, on the inefficient branch`, dx: -12, anchor: 'end' },
  ];
  const nodes = marks.map((mark, i) => {
    const x = sx(mark.p.sd), y = sy(mark.p.r);
    const g = el('g', { style: `cursor:default;opacity:${reduce ? 1 : 0};transition:opacity .4s ease ${0.8 + i * 0.06}s` }, svg);
    el('circle', { cx: x, cy: y, r: 13, fill: 'transparent' }, g);
    let shape: SVGElement;
    if (mark.shape === 'diamond') shape = el('path', { d: `M${x},${y - 7} l7,7 l-7,7 l-7,-7z`, fill: mark.color, stroke: '#fffdf9', 'stroke-width': 1.5 }, g);
    else if (mark.shape === 'ring') shape = el('circle', { cx: x, cy: y, r: 5.5, fill: '#fffdf9', stroke: mark.color, 'stroke-width': 2.2 }, g);
    else shape = el('circle', { cx: x, cy: y, r: 5.5, fill: mark.color, stroke: '#fffdf9', 'stroke-width': 1.5 }, g);
    text(g, x + (mark.dx ?? 10), y + (mark.dy ?? 4), mark.label, { 'text-anchor': mark.anchor ?? 'start', fill: mark.color === C.muted ? C.ink : mark.color, 'font-size': 12 });
    g.addEventListener('pointerenter', () => { shape.style.filter = 'brightness(.85)'; tip.show(shape, mark.tip); });
    g.addEventListener('pointerleave', () => { shape.style.filter = ''; tip.hide(); });
    return g;
  });

  onView(svg, () => {
    up.style.strokeDashoffset = '0';
    lo.style.opacity = '1';
    cal.style.opacity = '1';
    nodes.forEach((g) => (g.style.opacity = '1'));
  });
}

/* ---------- 2. growth of $1 ---------- */
function growth(d: PortfolioData) {
  const svg = document.getElementById('growth-svg') as unknown as SVGSVGElement;
  const fig = document.getElementById('growth-fig')!;
  const tip = tooltip(document.getElementById('growth-tip')!, fig);
  const W = 720, H = 340, m = { l: 48, r: 54, t: 14, b: 32 };
  const rows = d.growth.map((g) => ({ ...g, t: Date.parse(`${g.d}T00:00:00Z`) }));
  const t0 = rows[0].t, t1 = rows[rows.length - 1].t;
  const vals = rows.flatMap((r) => [r.tangency, r.equal, r.market]);
  const y0 = Math.floor(Math.min(...vals) * 2) / 2, y1 = Math.ceil(Math.max(...vals) * 2) / 2;
  const sx = (t: number) => m.l + ((t - t0) / (t1 - t0)) * (W - m.l - m.r);
  const sy = (v: number) => H - m.b - ((v - y0) / (y1 - y0)) * (H - m.t - m.b);

  for (let v = y0; v <= y1 + 1e-9; v += 0.5) {
    el('line', { x1: m.l, x2: W - m.r, y1: sy(v), y2: sy(v), stroke: v === 1 ? C.muted : C.line, 'stroke-dasharray': v === 1 ? '3 4' : '0' }, svg);
    text(svg, m.l - 8, sy(v) + 4, `$${v.toFixed(2)}`, { 'text-anchor': 'end' });
  }
  for (let y = 2021; y <= 2025; y++) text(svg, sx(Date.UTC(y, 0, 1)), H - 10, String(y), { 'text-anchor': 'middle' });

  const series = [
    { key: 'market' as const, color: C.muted, dash: '5 4', width: 1.8, label: 'S&P 500' },
    { key: 'equal' as const, color: C.second, dash: '', width: 2.2, label: 'Equal weights' },
    { key: 'tangency' as const, color: C.accent, dash: '', width: 2.4, label: 'Optimized' },
  ];
  const paths = series.map((s, i) => {
    const p = el('path', { d: rows.map((r, j) => `${j ? 'L' : 'M'}${sx(r.t).toFixed(1)},${sy(r[s.key]).toFixed(1)}`).join(''), fill: 'none', stroke: s.color, 'stroke-width': s.width, 'stroke-linejoin': 'round' }, svg);
    if (s.dash) { p.setAttribute('stroke-dasharray', s.dash); p.style.opacity = reduce ? '1' : '0'; p.style.transition = 'opacity .8s ease .4s'; }
    else drawIn(p, i * 0.15);
    const last = rows[rows.length - 1][s.key];
    text(svg, W - m.r + 6, sy(last) + 4, `$${last.toFixed(2)}`, { fill: s.color, 'font-size': 12, 'font-weight': 600 });
    return p;
  });

  // Hover: a guide line, a dot on each series, and a tooltip with the week's values.
  const guide = el('line', { y1: m.t, y2: H - m.b, stroke: C.muted, 'stroke-width': 1, visibility: 'hidden' }, svg);
  const dots = series.map((s) => el('circle', { r: 4.5, fill: s.color, stroke: '#fffdf9', 'stroke-width': 1.5, visibility: 'hidden' }, svg));
  const hit = el('rect', { x: m.l, y: m.t, width: W - m.l - m.r, height: H - m.t - m.b, fill: 'transparent', style: 'cursor:crosshair' }, svg);
  const fmt = (t: number) => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  hit.addEventListener('pointermove', (e) => {
    const { x } = svgPoint(svg, e as PointerEvent);
    const t = t0 + ((x - m.l) / (W - m.l - m.r)) * (t1 - t0);
    let i = 0;
    while (i < rows.length - 1 && rows[i + 1].t <= t) i++;
    if (i < rows.length - 1 && t - rows[i].t > rows[i + 1].t - t) i++;
    const r = rows[i];
    guide.setAttribute('x1', String(sx(r.t))); guide.setAttribute('x2', String(sx(r.t)));
    guide.setAttribute('visibility', 'visible');
    series.forEach((s, k) => { dots[k].setAttribute('cx', String(sx(r.t))); dots[k].setAttribute('cy', String(sy(r[s.key]))); dots[k].setAttribute('visibility', 'visible'); });
    const top = dots.reduce((a, b) => (Number(a.getAttribute('cy')) < Number(b.getAttribute('cy')) ? a : b));
    const html = `<b>${fmt(r.t)}</b><br>${[...series].reverse().map((s) => `${s.label}: $${r[s.key].toFixed(2)}`).join('<br>')}`;
    const tr = top.getBoundingClientRect();
    tip.at(tr.left + tr.width / 2, tr.top, html);
  });
  hit.addEventListener('pointerleave', () => {
    guide.setAttribute('visibility', 'hidden');
    dots.forEach((c) => c.setAttribute('visibility', 'hidden'));
    tip.hide();
  });

  onView(svg, () => paths.forEach((p) => { p.style.strokeDashoffset = '0'; p.style.opacity = '1'; }));
}

export function initPortfolioCharts() {
  const d = JSON.parse(document.getElementById('portfolio-data')!.textContent!) as PortfolioData;
  frontier(d);
  growth(d);
}
