// Ιριδίζοντα shapes. Κάθε <i class="blob" data-shape data-tone data-layer="back|front"> ζωγραφίζεται στο καμβά πίσω ή μπροστά από τις φιγούρες.
const VS = `attribute vec3 p;attribute vec3 n;uniform mat3 R;uniform vec4 S;uniform vec4 T;uniform float A;varying vec3 N;varying vec3 P;
void main(){float f=2.1;vec3 q=p;vec3 ph=vec3(T.x,T.x*.83+1.7,T.x*1.13+4.);
q+=A*vec3(sin(f*p.y+ph.x),sin(f*p.z+ph.y),sin(f*p.x+ph.z));
vec3 m=n-A*f*vec3(cos(f*p.x+ph.z)*n.z,cos(f*p.y+ph.x)*n.x,cos(f*p.z+ph.y)*n.y);
q=R*q;N=R*m;P=p;float w=1.-q.z*.16;gl_Position=vec4(S.xy*w+q.xy*S.zw,-q.z*.4*w,w);}`;
const FS = `precision highp float;varying vec3 N;varying vec3 P;uniform vec3 M,L,K,X,Y;uniform vec4 T;uniform float G;
// σατινέ ιριδισμός: το χρώμα γυρίζει με τη γωνία θέασης, χωρίς σκληρές λάμψεις
void main(){vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;float z=clamp(n.z,0.,1.);float fr=1.-z;
float u=.5+.5*dot(n,normalize(vec3(-.4,.8,.45)));
float film=dot(n,vec3(.5,-.42,.0))*.62+fr*.55+dot(P,vec3(.42,.3,.4))*.5+T.y*.1;
float a=.5+.5*sin(film*6.2832);
float b=.5+.5*sin(film*6.2832*.6+2.1+P.y*1.3);
// μεγάλες ζώνες: σκούρο -> κύριο -> πολύ ανοιχτό
vec3 c=mix(K,M,smoothstep(.02,.46,a));
c=mix(c,mix(M,L,.78),smoothstep(.52,1.,a)*.9);
c=mix(c,Y,smoothstep(.5,1.,b)*.5*(.35+.65*a));
c=mix(c,X,smoothstep(.45,0.,b)*.42*a);
c*=.5+.5*smoothstep(.02,.6,u*.75+z*.35);
c+=mix(L,Y,.5)*pow(fr,3.)*(.12+.38*u);
float h=max(dot(n,normalize(vec3(-.35,.6,.85))),0.);
c+=L*(pow(h,10.)*.1+pow(h,70.)*.45*G);
gl_FragColor=vec4(c,1.);}`;
const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255);
// κύριο, φωτεινό, σκοτεινό, και δύο χρώματα που εμφανίζονται στον ιριδισμό
const TONE = {
  green: ['#1FC829', '#D2FFC2', '#02260F', '#C8F53A', '#19C9B4'], pink: ['#FE0098', '#FFD0EA', '#2A0036', '#FF8FB0', '#8A4DFF'],
  lilac: ['#A380DE', '#F3EEFF', '#140F5C', '#4A5BFF', '#F3A6E6'], orange: ['#FF4100', '#FFD9B0', '#3D0410', '#FFA024', '#FE0098'],
  peach: ['#F59077', '#FFEBD2', '#42141C', '#FFC66B', '#E0609A'], red: ['#FE0000', '#FFB3A0', '#2E000C', '#FF6A1A', '#E6007E'],
};
for (const k in TONE) TONE[k] = TONE[k].map(hex);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const files = {};
const load = s => files[s] ||= fetch(new URL(`../models/${s}.bin`, import.meta.url)).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); });

const sample = a => { const o = [], st = Math.max(1, Math.floor(a.length / 3 / 260)) * 3; for (let i = 0; i < a.length; i += st) o.push(a[i] / 32767, a[i + 1] / 32767, a[i + 2] / 32767); return o; };
// πόσο απλώνει το shape με την τωρινή του στροφή (σε μονάδες μισού μεγέθους)
function extent(pts, R) {
  let top = 0, side = 0;
  for (let i = 0; i < pts.length; i += 3) {
    const [x, y, z] = [pts[i], pts[i + 1], pts[i + 2]], w = 1 - (R[2] * x + R[5] * y + R[8] * z) * .16;
    top = Math.max(top, (R[1] * x + R[4] * y + R[7] * z) / w); side = Math.max(side, Math.abs((R[0] * x + R[3] * y + R[6] * z) / w));
  }
  return [top + .09, side + .07];
}
const RISE = 26, SIDE = 9; // πόσα px βγαίνει ένα shape έξω από την κάρτα του, πάνω και στα πλάγια
class Layer {
  constructor(canvas) {
    this.c = canvas; this.mesh = {};
    const gl = this.gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.dead = true; });
    canvas.addEventListener('webglcontextrestored', () => { this.dead = false; this.mesh = {}; this.init(); });
    if (gl) this.init();
  }
  init() {
    const gl = this.gl, pr = this.pr = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(pr, o); }
    gl.bindAttribLocation(pr, 0, 'p'); gl.bindAttribLocation(pr, 1, 'n'); gl.linkProgram(pr); gl.useProgram(pr);
    this.u = Object.fromEntries(['R', 'S', 'T', 'A', 'M', 'L', 'K', 'X', 'Y', 'G'].map(k => [k, gl.getUniformLocation(pr, k)]));
    gl.enable(gl.DEPTH_TEST); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.clearColor(0, 0, 0, 0);
  }
  get(s) {
    const m = this.mesh[s]; if (m) return m.n ? m : null;
    this.mesh[s] = {};
    load(s).then(b => {
      const gl = this.gl, h = new DataView(b), nv = h.getUint32(0, true), ni = h.getUint32(4, true); let o = 12 + nv * 6; o += (4 - (nv * 6) % 4) % 4;
      const mk = (t, d) => { const x = gl.createBuffer(); gl.bindBuffer(t, x); gl.bufferData(t, d, gl.STATIC_DRAW); return x; };
      const vao = { p: mk(gl.ARRAY_BUFFER, new Int16Array(b, 12, nv * 3)), q: mk(gl.ARRAY_BUFFER, new Int8Array(b, o, nv * 4)), i: mk(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(b, o + nv * 4, ni)), n: ni, pts: sample(new Int16Array(b, 12, nv * 3)) };
      this.mesh[s] = vao; dirty = true;
    }).catch(e => console.warn('shape', s, e));
    return null;
  }
  size() {
    const d = Math.min(devicePixelRatio || 1, 2), w = this.c.clientWidth, h = this.c.clientHeight;
    if (this.w !== w || this.h !== h || this.d !== d) { this.w = w; this.h = h; this.d = d; this.c.width = w * d; this.c.height = h * d; this.gl.viewport(0, 0, w * d, h * d); }
  }
  draw(items, t) {
    const gl = this.gl; if (!gl || this.dead) return; this.size(); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    for (const b of items) {
      const m = this.get(b.shape); if (!m) continue;
      const r = b.size / 2; let { x, y, size } = b; if (x + r < 0 || x - r > this.w || y + r < 0 || y - r > this.h) continue;
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.bindBuffer(gl.ARRAY_BUFFER, m.p); gl.vertexAttribPointer(0, 3, gl.SHORT, true, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, m.q); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 4, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i);
      const s = b.seed, flat = b.shape === 'jack' || b.shape === 'ball';
      const rx = flat ? t * .31 + s : .38 * Math.sin(t * .43 + s) + b.ty, ry = flat ? t * .37 + s * 2 : .6 * Math.sin(t * .34 + s * 1.7) + b.tx, rz = b.rot + .16 * Math.sin(t * .27 + s) + b.spin;
      const [cx, sx, cy, sy, cz, sz] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry), Math.cos(rz), Math.sin(rz)];
      const R = [cz * cy, sz * cy, -sy, cz * sy * sx - sz * cx, sz * sy * sx + cz * cx, cy * sx, cz * sy * cx + sz * sx, sz * sy * cx - cz * sx, cy * cx];
      gl.uniformMatrix3fv(this.u.R, false, R);
      const box = b.box; gl.disable(gl.SCISSOR_TEST);
      if (box) {
        if (b.peek) { // ακουμπάει πάντα λίγο έξω από την πάνω πλευρά, ποτέ ως την επόμενη κάρτα
          const [top, side] = extent(m.pts, R); size = Math.min(size, (box.width / 2 + SIDE) / side * 2); y = box.top - RISE * b.grow + top * size / 2;
        }
        gl.enable(gl.SCISSOR_TEST); const bot = Math.max(0, this.h - box.bottom + b.cut); gl.scissor(0, bot * this.d, this.w * this.d, Math.max(0, this.h - bot) * this.d);
      }
      gl.uniform4f(this.u.S, x / this.w * 2 - 1, 1 - y / this.h * 2, size / this.w, size / this.h);
      gl.uniform4f(this.u.T, t * .8 + s * 3, t * .5 + s * 2, 0, 0); gl.uniform1f(this.u.A, b.shape === 'ball' ? .03 : .075); gl.uniform1f(this.u.G, b.shape === 'ball' ? 1 : 0);
      const [M, L, K, X, Y] = TONE[b.tone]; gl.uniform3fv(this.u.Y, Y); gl.uniform3fv(this.u.M, M); gl.uniform3fv(this.u.L, L); gl.uniform3fv(this.u.K, K); gl.uniform3fv(this.u.X, X);
      gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
    }
    gl.disable(gl.SCISSOR_TEST);
  }
}
let back, front, els = [], parts = [], dirty = true, ptr = [0, 0], cur = [0, 0], last = 0, clock = 0, lastY = 0, speed = 0;
const PAD = 160;
export function scan() {
  els = [...(window.__awards?.shadow || document).querySelectorAll('.blob')].map((e, i) => ({ e, mask: e.closest('[data-mask]'), shape: e.dataset.shape, tone: e.dataset.tone, layer: e.dataset.layer || 'back', rot: (+e.dataset.rot || 0) * Math.PI / 180, seed: i * 1.37 + 1, born: performance.now() + i * 60 }));
  parts = []; dirty = true;
}
// έκρηξη από σφαίρες τη στιγμή της ψήφου
export function burst(x, y, tone, size = 46) {
  if (still) return;
  for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.6, v = 420 + Math.random() * 620; parts.push({ shape: i % 5 ? 'ball' : 'jack', tone: i % 3 ? tone : ['pink', 'lilac', 'orange', 'green'][i % 4], x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, size: size * (.35 + Math.random() * .9), seed: Math.random() * 9, rot: 0, spin: 0, tx: 0, ty: 0 }); }
}
const ease = k => { k = Math.min(1, Math.max(0, k)); const q = k - 1; return 1 + 2.2 * q * q * q + 1.2 * q * q; };
function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden) { last = now; return; }
  const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
  if (still && !dirty) return;
  // όσο πιο γρήγορο το scroll, τόσο πιο ζωηρά κινούνται
  const sy = window.__awards ? -back.c.parentElement.getBoundingClientRect().top : scrollY, v = Math.min(2600, Math.abs(sy - lastY) / dt); lastY = sy; speed += (v - speed) * (v > speed ? .25 : .05);
  if (!still) clock += dt * (1 + speed / 650);
  // στο luben.tv ο καμβάς ξεκινά δεξιά από το πλαϊνό μενού (83px κλειστό, 240px ανοιχτό): οι θέσεις μετριούνται από την αριστερή άκρη του καμβά, όχι του παραθύρου
  const ox = back.c.getBoundingClientRect().left;
  const off = PAD, shift = `translate3d(0,${sy - off}px,0)`, vh = innerHeight; back.c.style.transform = front.c.style.transform = shift;
  cur[0] += (ptr[0] - cur[0]) * .05; cur[1] += (ptr[1] - cur[1]) * .05;
  const A = [], B = [];
  for (const b of els) {
    const r = b.e.getBoundingClientRect(); if (!r.width || r.bottom < -400 || r.top > vh + 400) continue;
    const turn = still ? 0 : (r.top + r.height / 2 - vh / 2) / vh; // στρίβει καθώς η κάρτα περνάει από την οθόνη
    const g = still ? 1 : ease((now - b.born) / 900), depth = b.layer !== 'front' || 'ball' in b.e.dataset ? .4 : 1;
    (b.layer === 'front' ? B : A).push({ ...b, grow: g, box: b.layer === 'back' && b.mask ? down(b.mask.getBoundingClientRect(), off) : null, peek: b.mask?.dataset.mask === 'card', cut: b.mask?.dataset.mask === 'card' ? 5 : 0, size: r.width * g, x: r.left - ox + r.width / 2 + cur[0] * 26 * depth, y: off + r.top + r.height / 2 + cur[1] * 20 * depth + Math.sin(clock * .7 + b.seed) * r.width * .03, tx: cur[0] * .5 + turn * .9, ty: cur[1] * .4 + turn * .35, spin: turn * .75 });
  }
  for (const p of parts) { p.vy += 1500 * dt; p.x += p.vx * dt; p.y += p.vy * dt; B.push({ ...p, x: p.x - ox, y: p.y + off }); }
  parts = parts.filter(p => p.y < innerHeight + 200);
  back.draw(A, clock); front.draw(B, clock); dirty = false;
}
const down = (r, o) => ({ top: r.top + o, bottom: r.bottom + o, width: r.width });
export function start(b, f) {
  back = new Layer(b); front = new Layer(f);
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') ptr = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; }, { passive: true });
  addEventListener('scroll', () => dirty = true, { passive: true }); addEventListener('resize', () => dirty = true);
  requestAnimationFrame(frame);
}
