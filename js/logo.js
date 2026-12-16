// LUBEN AWARDS διπλωμένο σε σκαλοπάτι: όρθιο ως τη μέση, ένα σπάσιμο, και ανοίγει προς τα έξω ως τη βάση.
import D from './logo-data.js';
const NS = 'http://www.w3.org/2000/svg';
const W = 1000;
// a: πού σπάει το γράμμα (0 πάνω, 1 κάτω). near: πόσο ανοίγει ως τη βάση. Ένα μόνο σπάσιμο.
const SHAPE = { a: .4, near: 1.4, h: 420 };
function fold(u, v, k, near) {
  const { a } = SHAPE, t = Math.max(0, (v - a) / (1 - a));
  return [(u - .5) * (1 + (near - 1) * k * t), v];
}
const f1 = x => x.toFixed(1);
function path(polys, map) {
  let d = '';
  for (const q of polys) { for (let i = 0; i < q.length; i += 2) { const [x, y] = map(q[i], q[i + 1]); d += (i ? 'L' : 'M') + f1(x) + ' ' + f1(y); } d += 'Z'; }
  return d;
}
export function makeLogo(el, { year = true, small = false } = {}) {
  const svg = document.createElementNS(NS, 'svg'), main = document.createElementNS(NS, 'path'), yr = document.createElementNS(NS, 'path');
  svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Luben Awards 2026'); svg.append(main); if (year) svg.append(yr);
  yr.setAttribute('class', 'yr'); el.append(svg);
  const near = small ? 1.31 : SHAPE.near, base = W / near, H = SHAPE.h;
  svg.setAttribute('viewBox', `0 0 ${W} ${f1(H * 1.02)}`);
  const draw = k => {
    main.setAttribute('d', path(D.line.p, (u, v) => { const [x, y] = fold(u, v, k, near); return [W / 2 + x * base, y * H]; }));
    if (year) {
      const free = (W - base * 1.06) / 2, h = H * SHAPE.a * .92, w = Math.min(free * .84, h * .72), y0 = 2;
      yr.setAttribute('d', path((small ? D.lb : D.l).p, (u, v) => [4 + u * w, y0 + v * h]) + path((small ? D.rb : D.r).p, (u, v) => [W - 4 - w + u * w, y0 + v * h]));
      yr.style.opacity = Math.max(0, Math.min(1, k * 1.6 - .5));
    }
  };
  draw(1); return { draw, svg };
}
// ανοίγει με ένα «τσακ»· με idle συνεχίζει να αναπνέει
export function unfold(L, idle) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const t0 = performance.now();
  (function go(t) {
    if (!L.svg.isConnected) return; const e = Math.max(0, t - t0) / 1000;
    if (e > 1.3 && !idle) return L.draw(1);
    L.draw(Math.max(0, e < 1.3 ? 1 - Math.exp(-5 * e) * Math.cos(9 * e) : 1 + .07 * Math.sin((e - 1.3) * 1.1))); requestAnimationFrame(go);
  })(t0);
}
