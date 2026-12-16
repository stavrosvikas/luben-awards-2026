// ΜΟΝΟ για το demo: ψεύτικα νούμερα και αποθήκευση στον browser. Δεν φορτώνεται ποτέ στην κανονική σελίδα.
const KEY = 'luben_awards_26_', mem = {};
const ls = {
  get(k) { try { return localStorage.getItem(KEY + k); } catch { return mem[k] ?? null; } },
  set(k, v) { try { localStorage.setItem(KEY + k, v); } catch { mem[k] = v; } },
  del(k) { try { localStorage.removeItem(KEY + k); } catch { delete mem[k]; } },
};
const seed = (slug, i) => { let h = 2166136261; for (const ch of slug + i) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return 300 + ((h >>> 0) % 4200); };
const extra = slug => JSON.parse(ls.get('n_' + slug) || '{}');

export const load = async () => {};
export const status = slug => ls.get('s_' + slug) || 'open';
export const counts = async (slug, n) => { const x = extra(slug); return Array.from({ length: n }, (_, i) => seed(slug, i) + (x[i] || 0)); };
export async function vote(slug, id, n) {
  if (status(slug) !== 'open') throw Object.assign(Error('closed'), { closed: true });
  const x = extra(slug); x[id] = (x[id] || 0) + 1; ls.set('n_' + slug, JSON.stringify(x));
  return counts(slug, n);
}
export const setStatus = (slug, s) => ls.set('s_' + slug, s);
export function reset(slugs) { for (const s of slugs) { ls.del('s_' + s); ls.del('n_' + s); document.cookie = `${KEY}${s}=; max-age=0; path=/`; } }
