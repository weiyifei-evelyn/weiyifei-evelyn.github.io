// Small helpers shared by the project-page charts. Plain SVG, no libraries.

const SVG = 'http://www.w3.org/2000/svg';
const css = getComputedStyle(document.documentElement);
export const C = {
  accent: css.getPropertyValue('--accent').trim(),
  second: css.getPropertyValue('--second').trim(),
  ink: css.getPropertyValue('--ink').trim(),
  muted: css.getPropertyValue('--muted').trim(),
  line: css.getPropertyValue('--line').trim(),
};
export const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function el<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>, parent?: Element) {
  const node = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  parent?.appendChild(node);
  return node;
}
export function text(parent: Element, x: number, y: number, s: string, attrs: Record<string, string | number> = {}) {
  const t = el('text', { x, y, 'font-size': 12, fill: C.muted, 'font-family': 'Inter, system-ui, sans-serif', ...attrs }, parent);
  t.textContent = s;
  return t;
}
export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
export const onView = (node: Element, fn: () => void) =>
  new IntersectionObserver(([e], obs) => { if (e.isIntersecting) { fn(); obs.disconnect(); } }, { threshold: 0.3 }).observe(node);

/** A dark tooltip positioned above a target element (or a point) inside a figure. */
export function tooltip(tip: HTMLElement, fig: HTMLElement) {
  const place = (x: number, y: number, html: string) => {
    const fr = fig.getBoundingClientRect();
    tip.innerHTML = html;
    tip.hidden = false;
    tip.style.left = `${Math.min(Math.max(x - fr.left, 120), fr.width - 120)}px`;
    tip.style.top = `${y - fr.top}px`;
  };
  return {
    show(target: Element, html: string) {
      const tr = target.getBoundingClientRect();
      place(tr.left + tr.width / 2, tr.top, html);
    },
    at(clientX: number, clientY: number, html: string) { place(clientX, clientY, html); },
    hide() { tip.hidden = true; },
  };
}

/** Map a pointer event to the SVG's own coordinate system. */
export function svgPoint(svg: SVGSVGElement, e: PointerEvent) {
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
  return { x: p.x, y: p.y };
}
