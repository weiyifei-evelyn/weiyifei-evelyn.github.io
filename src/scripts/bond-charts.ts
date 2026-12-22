// Charts for the bond immunization page: the yield curve and the rate-shock test.
import { C, reduce, el, text, onView, tooltip } from './svg-kit';

interface BondData {
  zeros: { t: number; s: number }[];
  curve: { t: number; s: number; f: number }[];
  tMax: number;
  liability: { flows: { t: number; cf: number }[] };
  sweep: { bp: number; assets: number; liabilities: number; gap: number }[];
}

const pct = (x: number, d = 2) => `${(x * 100).toFixed(d)}%`;
const signedUsd = (x: number) => `${x < 0 ? '−' : x > 0 ? '+' : ''}$${Math.abs(Math.round(x)).toLocaleString('en-US')}`;

/** Hide a solid line so it can be drawn in by setting strokeDashoffset to 0. */
function drawIn(path: SVGPathElement) {
  if (reduce) return;
  const len = path.getTotalLength();
  path.style.strokeDasharray = `${len}`;
  path.style.strokeDashoffset = `${len}`;
  path.style.transition = 'stroke-dashoffset 1.4s cubic-bezier(.2,.7,.2,1)';
}

/* ---------- 1. yield curve ---------- */
function curve(d: BondData) {
  const svg = document.getElementById('curve-svg') as unknown as SVGSVGElement;
  const fig = document.getElementById('curve-fig')!;
  const tip = tooltip(document.getElementById('curve-tip')!, fig);
  const W = 720, H = 340, m = { l: 56, r: 16, t: 14, b: 30 };
  const band = 44; // strip at the bottom for the payment bars
  const plotB = H - m.b - band - 10;
  const x0 = 0, x1 = 7.2;
  const vals = [...d.curve.flatMap((c) => [c.s, c.f]), ...d.zeros.map((z) => z.s)];
  const y0 = Math.floor(Math.min(...vals) * 1000 - 0.5) / 1000, y1 = Math.ceil(Math.max(...vals) * 1000 + 0.5) / 1000;
  const sx = (v: number) => m.l + ((v - x0) / (x1 - x0)) * (W - m.l - m.r);
  const sy = (v: number) => plotB - ((v - y0) / (y1 - y0)) * (plotB - m.t);

  for (let v = y0; v <= y1 + 1e-9; v += 0.001) {
    el('line', { x1: m.l, x2: W - m.r, y1: sy(v), y2: sy(v), stroke: C.line }, svg);
    text(svg, m.l - 8, sy(v) + 4, pct(v, 1), { 'text-anchor': 'end' });
  }
  for (let t = 0; t <= 7; t++) text(svg, sx(t), H - 8, `${t}y`, { 'text-anchor': 'middle' });

  // Region where the curve is held flat.
  el('rect', { x: sx(d.tMax), y: m.t, width: sx(x1) - sx(d.tMax), height: plotB - m.t, fill: `rgba(138,127,114,.07)` }, svg);
  el('line', { x1: sx(d.tMax), x2: sx(d.tMax), y1: m.t, y2: plotB, stroke: C.muted, 'stroke-dasharray': '3 4' }, svg);
  text(svg, sx(d.tMax) + 8, m.t + 14, 'Held flat beyond the last bond', { 'font-size': 11.5 });

  // Payment bars.
  const maxCf = Math.max(...d.liability.flows.map((f) => f.cf));
  text(svg, m.l - 8, H - m.b - band / 2 + 2, 'Payments', { 'text-anchor': 'end', 'font-size': 11 });
  for (const f of d.liability.flows) {
    const h = (f.cf / maxCf) * (band - 6);
    const bar = el('rect', { x: sx(f.t) - 9, y: H - m.b - h, width: 18, height: h, rx: 3, fill: 'rgba(138,127,114,.32)', style: 'cursor:default' }, svg);
    bar.addEventListener('pointerenter', () => tip.show(bar, `<b>Year ${f.t} payment</b><br>$${(f.cf / 1e6).toFixed(2)} million`));
    bar.addEventListener('pointerleave', () => tip.hide());
  }
  el('line', { x1: m.l, x2: W - m.r, y1: H - m.b, y2: H - m.b, stroke: C.line }, svg);

  // The fit is only defined between the first and last bond, so draw the curves there
  // and show the flat extension beyond the last bond as a light dashed line.
  const tMin = d.zeros[0].t;
  const fitted = d.curve.filter((c) => c.t >= tMin && c.t <= d.tMax);
  const path = (key: 's' | 'f') => fitted.map((c, i) => `${i ? 'L' : 'M'}${sx(c.t).toFixed(1)},${sy(c[key]).toFixed(1)}`).join('');
  const fwd = el('path', { d: path('f'), fill: 'none', stroke: C.second, 'stroke-width': 2, 'stroke-dasharray': '6 5', style: `opacity:${reduce ? 1 : 0};transition:opacity .8s ease .6s` }, svg);
  const flatRate = d.curve.find((c) => c.t > d.tMax)!.s;
  const flat = el('line', { x1: sx(fitted[fitted.length - 1].t), x2: sx(x1), y1: sy(flatRate), y2: sy(flatRate), stroke: C.accent, 'stroke-width': 2, 'stroke-dasharray': '2 5', 'stroke-linecap': 'round', style: `opacity:${reduce ? 1 : 0};transition:opacity .8s ease 1.2s` }, svg);
  const spot = el('path', { d: path('s'), fill: 'none', stroke: C.accent, 'stroke-width': 2.4, 'stroke-linecap': 'round' }, svg);
  drawIn(spot);

  const dots = d.zeros.map((z, i) => {
    const c = el('circle', { cx: sx(z.t), cy: sy(z.s), r: 5.5, fill: C.accent, stroke: '#fffdf9', 'stroke-width': 2, style: `cursor:default;opacity:${reduce ? 1 : 0};transition:opacity .4s ease ${0.3 + i * 0.07}s` }, svg);
    c.addEventListener('pointerenter', () => { c.setAttribute('r', '7'); tip.show(c, `<b>${z.t.toFixed(2)} years</b><br>Spot rate ${pct(z.s, 3)}`); });
    c.addEventListener('pointerleave', () => { c.setAttribute('r', '5.5'); tip.hide(); });
    return c;
  });

  onView(svg, () => {
    spot.style.strokeDashoffset = '0';
    fwd.style.opacity = '1';
    flat.style.opacity = '1';
    dots.forEach((c) => (c.style.opacity = '1'));
  });
}

/* ---------- 2. rate-shock test ---------- */
function stress(d: BondData) {
  const svg = document.getElementById('stress-svg') as unknown as SVGSVGElement;
  const input = document.getElementById('shift') as HTMLInputElement;
  const out = document.getElementById('shift-out')!;
  const ro = { a: document.getElementById('ro-a')!, l: document.getElementById('ro-l')!, g: document.getElementById('ro-g')! };
  const W = 720, H = 260, m = { l: 70, r: 16, t: 16, b: 34 };
  const gaps = d.sweep.map((s) => s.gap);
  const lo = Math.min(...gaps) * 1.15, hi = Math.max(0, ...gaps) + Math.abs(lo) * 0.12;
  const sx = (bp: number) => m.l + ((bp + 105) / 210) * (W - m.l - m.r);
  const sy = (v: number) => m.t + ((hi - v) / (hi - lo)) * (H - m.t - m.b);

  const step = Math.pow(10, Math.floor(Math.log10(Math.abs(lo)))) * (Math.abs(lo) > 2000 ? 1 : 0.5);
  for (let v = 0; v >= lo; v -= step) {
    el('line', { x1: m.l, x2: W - m.r, y1: sy(v), y2: sy(v), stroke: v === 0 ? C.muted : C.line }, svg);
    text(svg, m.l - 8, sy(v) + 4, signedUsd(v), { 'text-anchor': 'end' });
  }
  for (const bp of [-100, -50, 0, 50, 100]) text(svg, sx(bp), H - 10, bp === 0 ? '0' : `${bp > 0 ? '+' : '−'}${Math.abs(bp / 100).toFixed(1)}%`, { 'text-anchor': 'middle' });

  const bw = ((W - m.l - m.r) / 21) * 0.62;
  const bars = d.sweep.map((s, i) => {
    const y = Math.min(sy(0), sy(s.gap)), h = Math.max(1.5, Math.abs(sy(s.gap) - sy(0)));
    const r = el('rect', { x: sx(s.bp) - bw / 2, y, width: bw, height: h, rx: 2, fill: C.accent, 'fill-opacity': 0.3, style: `cursor:pointer;transform-origin:center ${sy(0)}px;transform-box:view-box;transition:transform .7s cubic-bezier(.2,.7,.2,1) ${i * 0.025}s, fill-opacity .2s` }, svg);
    if (!reduce) r.style.transform = 'scaleY(0)';
    r.addEventListener('click', () => { input.value = String(s.bp); update(); });
    return r;
  });

  function update() {
    const bp = Number(input.value);
    const s = d.sweep.find((x) => x.bp === bp)!;
    out.textContent = bp === 0 ? '0.00%' : `${bp > 0 ? '+' : '−'}${Math.abs(bp / 100).toFixed(2)}%`;
    ro.a.textContent = signedUsd(s.assets);
    ro.l.textContent = signedUsd(s.liabilities);
    ro.g.textContent = signedUsd(s.gap);
    bars.forEach((b, i) => b.setAttribute('fill-opacity', d.sweep[i].bp === bp ? '1' : '0.3'));
  }
  input.addEventListener('input', update);
  update();
  onView(svg, () => bars.forEach((b) => (b.style.transform = 'none')));
}

export function initBondCharts() {
  const d = JSON.parse(document.getElementById('bond-data')!.textContent!) as BondData;
  curve(d);
  stress(d);
}
