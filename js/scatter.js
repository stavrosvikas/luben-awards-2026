// Σκορπίζει τα μπαλάκια: άλλη θέση και μέγεθος σε κάθε κατηγορία, ίδια κάθε φορά που την ανοίγεις.
// Κάθε μπαλάκι έχει έναν στόχο και κάθεται στο κοντινότερο σημείο που δεν κρύβει κείμενο ή πρόσωπο.
import { FACES } from './faces.js';
const AIR = 12, UP = 20, OUT = 8; // απόσταση από κείμενα, πόσο βγαίνει από πάνω και από τα πλάγια (από κάτω ποτέ)
const frac = v => v - Math.floor(v);
const hit = (x, y, r, b) => { const dx = Math.max(b.left - x, 0, x - b.right), dy = Math.max(b.top - y, 0, y - b.bottom); return Math.max(0, r - Math.hypot(dx, dy)); };
const box = (left, top, w, h) => ({ left, top, right: left + w, bottom: top + h });

export function scatter(app) {
  // μετράμε στην τελική θέση, όχι στη μέση της εισόδου
  const anim = app.getAnimations?.({ subtree: true }).filter(a => a.animationName === 'in').map(a => [a, a.currentTime]) || [];
  anim.forEach(([a]) => a.currentTime = 350);
  const text = [...app.querySelectorAll('.line,.name,.top span,.lbl,.card .res,.foot .btn,.mark,.back,.cnt')].map(e => e.getBoundingClientRect()).filter(r => r.width);
  // εκεί θα εμφανιστούν το ποσοστό και το «Η ψήφος σου» μετά την ψήφο
  for (const n of app.querySelectorAll('.nom')) { const r = n.querySelector('.name').getBoundingClientRect(), fs = parseFloat(getComputedStyle(n.querySelector('.pct')).fontSize), h = fs * .8 + 10, q = n.getBoundingClientRect(); text.push(box(q.left, q.top, Math.min(q.width, 150), 34)); text.push(box(r.left, r.top - h, Math.max(90, fs * 1.35), h)); }
  const face = [...app.querySelectorAll('.nom img,.lineup:not(.col,.strips) img,.champ img')].map(e => { const r = e.getBoundingClientRect(), c = e.closest('.nom')?.getBoundingClientRect() || r, w = r.height * .8; const f = e.dataset.face?.split(',').map(Number);
    if (f) { const s = Math.max(r.width / 900, r.height / 1200), W = 900 * s, H = 1200 * s, q = getComputedStyle(e).objectPosition.split(' ').map(parseFloat); return box(r.left + (r.width - W) * q[0] / 100 + f[0] * W, r.top + (r.height - H) * q[1] / 100 + f[1] * H, f[2] * W, f[3] * H); }
    return box(c.left + c.width / 2 - w * .26, r.top + r.height * .1, w * .52, r.height * .5); });
  for (const e of app.querySelectorAll('[data-faces]')) { const r = e.getBoundingClientRect(); for (const f of FACES[e.dataset.faces] || []) face.push(box(r.left + f[0] * r.width, r.top + f[1] * r.height, f[2] * r.width, f[3] * r.height)); }
  // ταμπέλες και γράμματα στις τούρτες δεν καλύπτονται ποτέ
  for (const e of app.querySelectorAll('.strips img,.cake .nom img')) { const r = e.getBoundingClientRect(), k = e.closest('.cake') ? [.12, .1, .76, .62] : [0, .16, 1, .36]; if (r.width) text.push(box(r.left + r.width * k[0], r.top + r.height * k[1], r.width * k[2], r.height * k[3])); }
  const put = [];
  for (const host of app.querySelectorAll('[data-mask]')) {
    const H = host.getBoundingClientRect(), mine = []; if (!H.width) continue;
    for (const b of host.querySelectorAll('.blob[data-ball]')) {
      const n = +b.dataset.ball, r = b.getBoundingClientRect().width / 2, tx = frac(n * .6180 + .07), ty = frac(n * .7549 + .31);
      let best = null, cost = 1e9;
      for (let i = 0; i <= 28; i++) for (let j = 0; j <= 28; j++) {
        const x = H.left - OUT + r + (H.width + 2 * OUT - 2 * r) * i / 28, y = H.top - UP + r + (H.height + UP - 14 - 2 * r) * j / 28;
        let c = Math.hypot(i / 28 - tx, j / 28 - ty);
        for (const t of text) c += hit(x, y, r + AIR, t) * 4;
        for (const f of face) c += hit(x, y, r + 4, f) * 3;
        for (const m of mine) c += Math.max(0, .34 - Math.hypot((x - m[0]) / H.width, (y - m[1]) / H.height)) * 6;
        if (c < cost) { cost = c; best = [x, y]; }
      }
      mine.push(best); put.push([b, best[0] - H.left - r - host.clientLeft, best[1] - H.top - r - host.clientTop]);
    }
  }
  for (const [b, x, y] of put) { b.style.left = x + 'px'; b.style.top = y + 'px'; b.style.right = b.style.bottom = 'auto'; }
  anim.forEach(([a, t]) => a.currentTime = t);
}
