// Δοκιμαστικός server για να φαίνεται πώς μιλά η σελίδα με το API. ΟΧΙ για παραγωγή: κρατά τις ψήφους στη μνήμη.
// node mock/server.mjs  ->  http://localhost:8840
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { extname, join, normalize } from 'node:path'; import { fileURLToPath } from 'node:url';
import { CATEGORIES } from '../js/config.js';
const ROOT = fileURLToPath(new URL('..', import.meta.url)), PORT = +process.env.PORT || 8840;
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff': 'font/woff', '.bin': 'application/octet-stream' };

// πρόγραμμα: το πραγματικό από το js/config.js. Με SLOT=60 για γρήγορη δοκιμή: μία κατηγορία κάθε 60s, η μία μετά την άλλη
const SLOT = +process.env.SLOT * 1000, T0 = Date.now();
const plan = Object.fromEntries(CATEGORIES.map((k, i) => [k.slug, SLOT ? { opens: T0 + i * SLOT, closes: T0 + (i + 1) * SLOT, override: null } : { opens: Date.parse(k.opens), closes: Date.parse(k.closes), override: null }]));
const votes = Object.fromEntries(CATEGORIES.map(k => [k.slug, k.nominees.map(() => 0)]));

const status = (p, now = Date.now()) => p.override || (!p.opens || now < p.opens ? 'locked' : p.closes && now >= p.closes ? 'closed' : 'open');
const json = (res, code, body, cache = 'no-store') => { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': cache }); res.end(JSON.stringify(body)); };

createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/api/state') return json(res, 200, { categories: Object.fromEntries(Object.entries(plan).map(([k, p]) => { const s = status(p); return [k, s === 'closed' ? { status: s, counts: votes[k] } : { status: s }]; })) }, 'public, max-age=5');
  if (u.pathname === '/api/results') { const k = u.searchParams.get('k'); return Object.hasOwn(votes, k) && status(plan[k]) !== 'locked' ? json(res, 200, { counts: votes[k] }, 'public, max-age=5') : json(res, 404, {}); }
  if (u.pathname === '/api/vote' && req.method === 'POST') {
    let b = ''; for await (const c of req) { b += c; if (b.length > 500) return json(res, 413, {}); }
    let v; try { v = JSON.parse(b); } catch { return json(res, 400, {}); }
    if (!Object.hasOwn(votes, v?.k) || !Number.isInteger(v.id) || !(v.id in votes[v.k])) return json(res, 400, {});
    if (status(plan[v.k]) !== 'open') return json(res, 409, { error: 'closed' });
    votes[v.k][v.id]++; return json(res, 200, { counts: votes[v.k] });
  }
  const p = normalize(decodeURIComponent(u.pathname)).replace(/^([/\\]|\.\.)+/, ''), f = join(ROOT, p.endsWith('/') || p.endsWith('\\') || !extname(p) ? join(p, 'index.html') : p);
  try { const d = await readFile(f); res.writeHead(200, { 'Content-Type': TYPE[extname(f)] || 'application/octet-stream' }); res.end(d); } catch { res.writeHead(404); res.end(); }
}).listen(PORT, '127.0.0.1', () => console.log(`http://localhost:${PORT}  (${SLOT ? `κάθε κατηγορία ${SLOT / 1000}s` : 'πραγματικό πρόγραμμα'})`));
