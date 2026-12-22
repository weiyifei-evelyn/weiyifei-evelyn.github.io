// Interactive charts for the airfare project page. Plain SVG, no libraries.
// Data comes from two <script type="application/json"> tags rendered by the page.

type Row = [string, string, number, number, number, number, string, string];
interface Slope { group: string; n_markets: number; estimate: number; ci_lower: number; ci_upper: number; p_value: number }
interface Results {
  models: { model: string; n_coef: number; AIC: number; BIC: number; adj_R2: number; CV_RMSE: number }[];
  gapByModel: { model: string; estimate: number; ci_lower: number; ci_upper: number; p_value: number }[];
  finalSlopes: { quantity: string; estimate: number; ci_lower: number; ci_upper: number; p_value: number }[];
  dominantSlopes: Slope[];
  lowestSlopes: Slope[];
  sensitivity: { analysis: string; n: number; difference: number; ci_lower: number; ci_upper: number; p_value: number }[];
  simpleFits: Record<'dominant' | 'lowest', { intercept: number; slope: number }>;
}

import { C, reduce, el, text, esc, onView, tooltip } from './svg-kit';

const money = (x: number) => `$${x.toFixed(2)}`;

/* ---------- 1. scatter with anchor toggle ---------- */
function scatter(rows: Row[], fits: Results['simpleFits']) {
  const svg = document.getElementById('scatter') as unknown as SVGSVGElement;
  const fig = document.getElementById('scatter-fig')!;
  const tip = tooltip(document.getElementById('scatter-tip')!, fig);
  const W = 720, H = 400, m = { l: 58, r: 14, t: 14, b: 46 };
  const xs = rows.flatMap((r) => [r[3], r[4]]), ys = rows.map((r) => r[5]);
  const x0 = Math.floor(Math.min(...xs) / 100) * 100, x1 = Math.ceil(Math.max(...xs) / 100) * 100;
  const y0 = Math.floor(Math.min(...ys) / 100) * 100, y1 = Math.ceil(Math.max(...ys) / 100) * 100;
  const sx = (v: number) => m.l + ((v - x0) / (x1 - x0)) * (W - m.l - m.r);
  const sy = (v: number) => H - m.b - ((v - y0) / (y1 - y0)) * (H - m.t - m.b);

  for (let v = y0; v <= y1; v += 100) {
    el('line', { x1: m.l, x2: W - m.r, y1: sy(v), y2: sy(v), stroke: C.line }, svg);
    text(svg, m.l - 8, sy(v) + 4, `$${v}`, { 'text-anchor': 'end' });
  }
  for (let v = x0; v <= x1; v += 100) text(svg, sx(v), H - m.b + 18, `$${v}`, { 'text-anchor': 'middle' });
  const xLabel = text(svg, (m.l + W - m.r) / 2, H - 6, 'Dominant carrier’s fare', { 'text-anchor': 'middle', fill: C.ink });
  text(svg, 14, (m.t + H - m.b) / 2, 'Residual fare', { 'text-anchor': 'middle', fill: C.ink, transform: `rotate(-90 14 ${(m.t + H - m.b) / 2})` });

  // dashed y = x, clipped to the plot
  const lo = Math.max(x0, y0), hi = Math.min(x1, y1);
  el('line', { x1: sx(lo), y1: sy(lo), x2: sx(hi), y2: sy(hi), stroke: C.muted, 'stroke-dasharray': '4 4' }, svg);

  const dots = el('g', {}, svg);
  const circles = rows.map((r, i) => el('circle', { cx: sx(r[3]), cy: sy(r[5]), r: 3.2, fill: C.accent, 'fill-opacity': 0.32, 'data-i': i }, dots));
  const fit = el('line', { stroke: C.accent, 'stroke-width': 2.2 }, svg);
  const placeFit = (k: 'dominant' | 'lowest') => {
    const { intercept: a, slope: b } = fits[k];
    fit.setAttribute('x1', String(sx(x0))); fit.setAttribute('y1', String(sy(a + b * x0)));
    fit.setAttribute('x2', String(sx(x1))); fit.setAttribute('y2', String(sy(a + b * x1)));
  };
  placeFit('dominant');

  let anchor: 'dominant' | 'lowest' = 'dominant';
  function setAnchor(next: 'dominant' | 'lowest') {
    if (next === anchor) return;
    anchor = next;
    const col = next === 'dominant' ? 3 : 4;
    const color = next === 'dominant' ? C.accent : C.second;
    xLabel.textContent = next === 'dominant' ? 'Dominant carrier’s fare' : 'Lowest-fare carrier’s fare';
    fit.setAttribute('stroke', color);
    placeFit(next);
    const from = circles.map((c) => Number(c.getAttribute('cx')));
    const to = rows.map((r) => sx(r[col]));
    circles.forEach((c) => c.setAttribute('fill', color));
    if (reduce) { circles.forEach((c, i) => c.setAttribute('cx', String(to[i]))); return; }
    const t0 = performance.now(), dur = 750;
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / dur), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      circles.forEach((c, i) => c.setAttribute('cx', String(from[i] + (to[i] - from[i]) * e)));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  document.querySelectorAll<HTMLButtonElement>('.seg button').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('.seg button').forEach((x) => x.classList.toggle('on', x === b));
      setAnchor(b.dataset.anchor as 'dominant' | 'lowest');
    });
  });

  let hot: SVGCircleElement | null = null;
  dots.addEventListener('pointerover', (e) => {
    const c = e.target as SVGCircleElement;
    if (c.tagName !== 'circle') return;
    if (hot) { hot.setAttribute('r', '3.2'); hot.setAttribute('fill-opacity', '0.32'); }
    hot = c; c.setAttribute('r', '6'); c.setAttribute('fill-opacity', '1');
    const r = rows[Number(c.dataset.i)];
    tip.show(c, `<b>${esc(r[0])} – ${esc(r[1])}</b><br>Residual ${money(r[5])}<br>Dominant (${esc(r[6])}) ${money(r[3])} · Lowest ${money(r[4])}`);
  });
  dots.addEventListener('pointerleave', () => {
    if (hot) { hot.setAttribute('r', '3.2'); hot.setAttribute('fill-opacity', '0.32'); hot = null; }
    tip.hide();
  });
}

/* ---------- 2. model comparison ---------- */
const MODEL_TERMS: Record<string, string> = {
  A: 'Both anchor fares only',
  B: 'A + log distance, log passengers',
  C: 'B + both market shares',
  D: 'C + airline groups',
  E: 'D + curve in log distance',
  F: 'D + slopes differ by airline group',
  G: 'E + slopes differ by airline group',
  H: 'G + 12 city indicators',
};
function models(res: Results) {
  const box = document.getElementById('models-chart')!;
  const detail = document.getElementById('model-detail')!;
  const max = Math.max(...res.models.map((m) => m.CV_RMSE)) * 1.04;
  const best = res.models.reduce((a, b) => (b.CV_RMSE < a.CV_RMSE ? b : a));
  const rows = res.models.map((m, i) => {
    const letter = m.model.slice(0, 1);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mrow';
    btn.style.cssText = 'display:grid;grid-template-columns:28px minmax(0,1fr) 64px;align-items:center;gap:10px;background:none;border:0;padding:4px 6px;border-radius:8px;cursor:pointer;text-align:left;font-size:13.5px;transition:background .2s';
    const isBest = m === best;
    btn.innerHTML =
      `<span style="font-family:var(--serif);font-size:18px;color:${isBest ? C.accent : C.ink}">${letter}</span>` +
      `<span style="position:relative;height:26px;display:flex;align-items:center">` +
      `<span class="mbar" style="position:absolute;left:0;top:3px;bottom:3px;width:${(m.CV_RMSE / max) * 100}%;background:${isBest ? C.accent : 'rgba(138,127,114,.22)'};border-radius:0 6px 6px 0;transform-origin:left;transform:scaleX(${reduce ? 1 : 0});transition:transform .9s cubic-bezier(.2,.7,.2,1) ${i * 0.07}s"></span>` +
      `<span style="position:relative;padding-left:10px;color:${isBest ? '#fff' : C.ink};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(MODEL_TERMS[letter])}</span></span>` +
      `<span style="font-variant-numeric:tabular-nums;color:${isBest ? C.accent : C.muted};font-weight:${isBest ? 600 : 400}">$${m.CV_RMSE.toFixed(2)}</span>`;
    const gap = res.gapByModel[i];
    const show = () => {
      rows.forEach((r) => (r.style.background = 'none'));
      btn.style.background = 'rgba(180,83,42,.07)';
      detail.innerHTML =
        `<p><b>Model ${letter}${isBest ? ' (final)' : letter === 'G' ? ' (BIC’s pick)' : ''}:</b> ${esc(MODEL_TERMS[letter])}</p>` +
        `<p class="stats">${m.n_coef} coefficients · AIC ${m.AIC.toFixed(1)} · BIC ${m.BIC.toFixed(1)} · adj. R² ${m.adj_R2.toFixed(3)} · CV error $${m.CV_RMSE.toFixed(2)} · gap ${gap.estimate.toFixed(3)} (p = ${gap.p_value.toFixed(3)})</p>`;
    };
    btn.addEventListener('mouseenter', show);
    btn.addEventListener('focus', show);
    btn.addEventListener('click', show);
    box.appendChild(btn);
    if (isBest) queueMicrotask(show);
    return btn;
  });
  onView(box, () => box.querySelectorAll<HTMLElement>('.mbar').forEach((b) => (b.style.transform = 'scaleX(1)')));
}

/* ---------- 3 & 4. forest plots ---------- */
type ForestItem = { heading: string } | { label: string; est: number; lo: number; hi: number; color: string; diamond?: boolean; strong?: boolean; tip: string };
function forest(svgId: string, tipId: string, items: ForestItem[], domain: [number, number], ticks: number[], zeroDashed: boolean) {
  const svg = document.getElementById(svgId) as unknown as SVGSVGElement;
  const fig = svg.parentElement!;
  const tip = tooltip(document.getElementById(tipId)!, fig);
  const W = 720, rowH = 30, m = { l: 260, r: 20, t: 10, b: 36 };
  const H = m.t + items.length * rowH + m.b;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const sx = (v: number) => m.l + ((v - domain[0]) / (domain[1] - domain[0])) * (W - m.l - m.r);
  for (const t of ticks) {
    el('line', { x1: sx(t), x2: sx(t), y1: m.t, y2: H - m.b, stroke: t === 0 ? C.muted : C.line, 'stroke-dasharray': t === 0 && zeroDashed ? '4 4' : '0' }, svg);
    text(svg, sx(t), H - m.b + 18, t.toFixed(1), { 'text-anchor': 'middle' });
  }
  const marks: SVGGElement[] = [];
  items.forEach((it, i) => {
    const y = m.t + i * rowH + rowH / 2;
    if ('heading' in it) {
      text(svg, 0, y + 4, it.heading, { fill: C.ink, 'font-weight': 600, 'font-size': 12.5 });
      return;
    }
    text(svg, 12, y + 4, it.label, { fill: it.strong ? C.ink : C.muted, 'font-weight': it.strong ? 600 : 400 });
    const g = el('g', { class: 'fmark', style: `cursor:default;opacity:${reduce ? 1 : 0};transition:opacity .5s ease ${i * 0.05}s` }, svg) as SVGGElement;
    el('rect', { x: m.l, y: y - rowH / 2, width: W - m.l - m.r, height: rowH, fill: 'transparent' }, g);
    el('line', { x1: sx(it.lo), x2: sx(it.hi), y1: y, y2: y, stroke: it.color, 'stroke-width': 2.2, 'stroke-linecap': 'round' }, g);
    if (it.diamond) el('path', { d: `M${sx(it.est)},${y - 7} l7,7 l-7,7 l-7,-7z`, fill: it.color }, g);
    else el('circle', { cx: sx(it.est), cy: y, r: 5, fill: it.color }, g);
    g.addEventListener('pointerenter', () => { g.style.filter = 'brightness(.85)'; tip.show(g.querySelector('line')!, it.tip); });
    g.addEventListener('pointerleave', () => { g.style.filter = ''; tip.hide(); });
    marks.push(g);
  });
  onView(svg, () => marks.forEach((g) => (g.style.opacity = '1')));
}

const DOMINANT_NAMES: Record<string, string> = { DL: 'Delta', AA: 'American', UA: 'United', WN: 'Southwest', AS: 'Alaska', Other: 'Other airlines' };
const LOWEST_NAMES: Record<string, string> = { Legacy: 'Legacy', LCC: 'Low-cost', ULCC: 'Ultra-low-cost' };
const ci = (a: number, b: number) => `95% CI ${a.toFixed(2)} to ${b.toFixed(2)}`;

function slopes(res: Results) {
  const [dom, low] = res.finalSlopes;
  const items: ForestItem[] = [
    { heading: 'Per $1 of the dominant carrier’s fare' },
    { label: 'All markets', est: dom.estimate, lo: dom.ci_lower, hi: dom.ci_upper, color: C.accent, diamond: true, strong: true, tip: `<b>All markets: ${dom.estimate.toFixed(2)}</b><br>${ci(dom.ci_lower, dom.ci_upper)}` },
    ...res.dominantSlopes.map((s) => ({ label: `${DOMINANT_NAMES[s.group]} dominant [${s.n_markets}]`, est: s.estimate, lo: s.ci_lower, hi: s.ci_upper, color: C.accent, tip: `<b>${DOMINANT_NAMES[s.group]} dominant: ${s.estimate.toFixed(2)}</b><br>${ci(s.ci_lower, s.ci_upper)} · ${s.n_markets} markets` })),
    { heading: 'Per $1 of the lowest fare' },
    { label: 'All markets', est: low.estimate, lo: low.ci_lower, hi: low.ci_upper, color: C.second, diamond: true, strong: true, tip: `<b>All markets: ${low.estimate.toFixed(2)}</b><br>${ci(low.ci_lower, low.ci_upper)}` },
    ...res.lowestSlopes.map((s) => ({ label: `${LOWEST_NAMES[s.group]} lowest [${s.n_markets}]`, est: s.estimate, lo: s.ci_lower, hi: s.ci_upper, color: C.second, tip: `<b>${LOWEST_NAMES[s.group]} lowest: ${s.estimate.toFixed(2)}</b><br>${ci(s.ci_lower, s.ci_upper)} · ${s.n_markets} markets` })),
  ];
  forest('slopes', 'slopes-tip', items, [-0.15, 0.8], [0, 0.2, 0.4, 0.6, 0.8], false);
}

const SENS_NAMES: Record<string, string> = {
  'Final model (2026 Q1, residual share >= 5%)': 'Final model H (2026 Q1)',
  'Drop most influential market': 'Drop Aspen–New York',
  'Residual share >= 10%': 'Residual share at least 10%',
  '2025 Q1': '2025 Q1 data',
  '2025 Q3': '2025 Q3 data',
  '2025 Q4': '2025 Q4 data',
  'Add next 12 city indicators': 'Add 12 more city indicators',
  'Spline in log distance instead of quadratic': 'Spline instead of quadratic',
};
function gaps(res: Results) {
  const items: ForestItem[] = res.sensitivity.map((s, i) => {
    const sig = s.ci_upper < 0 || s.ci_lower > 0;
    const final = i === 0;
    const p = s.p_value < 0.001 ? 'p < 0.001' : `p = ${s.p_value.toFixed(3)}`;
    return {
      label: SENS_NAMES[s.analysis] ?? s.analysis, est: s.difference, lo: s.ci_lower, hi: s.ci_upper,
      color: final ? C.ink : sig ? C.accent : 'rgba(138,127,114,.75)', strong: final || sig,
      tip: `<b>${esc(SENS_NAMES[s.analysis] ?? s.analysis)}: ${s.difference.toFixed(2)}</b><br>${ci(s.ci_lower, s.ci_upper)} · ${p} · ${s.n} markets`,
    };
  });
  forest('gaps', 'gaps-tip', items, [-0.7, 0.3], [-0.6, -0.4, -0.2, 0, 0.2], true);
}

export function initAirfareCharts() {
  const res = JSON.parse(document.getElementById('airfare-results')!.textContent!) as Results;
  const mk = JSON.parse(document.getElementById('airfare-markets')!.textContent!) as { rows: Row[] };
  scatter(mk.rows, res.simpleFits);
  models(res);
  slopes(res);
  gaps(res);
}
