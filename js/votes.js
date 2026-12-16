// Η σελίδα μιλά μόνο με αυτό το αρχείο. Πίσω του υπάρχει είτε ο server (votes-api.js) είτε το demo (votes-demo.js).
const impl = await import('demo' in document.documentElement.dataset ? './votes-demo.js' : './votes-api.js');
export const KEY = 'luben_awards_26_';
const YEAR = 31536000;

export const load = () => impl.load();                    // φέρνει την κατάσταση όλων των κατηγοριών
export const status = slug => impl.status(slug);          // 'locked' | 'open' | 'closed'
export const counts = (slug, n) => impl.counts(slug, n);  // ψήφοι ανά υποψήφιο, με τη σειρά του config.js
export function myVote(slug) {
  const m = document.cookie.match(new RegExp('(?:^|; )' + KEY + slug + '=(\\d+)'));
  return m ? +m[1] : null;
}
// το cookie μπαίνει μόνο αφού ο server δεχτεί την ψήφο
export async function cast(slug, id, n) {
  if (myVote(slug) !== null) return counts(slug, n);
  const c = await impl.vote(slug, id, n);
  document.cookie = `${KEY}${slug}=${id}; max-age=${YEAR}; path=/; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;
  return c;
}
// ακέραια ποσοστά που βγάζουν πάντα 100
export function percents(list) {
  const t = list.reduce((a, b) => a + b, 0); if (!t) return list.map(() => 0);
  const raw = list.map(v => v * 100 / t), out = raw.map(Math.floor);
  const order = raw.map((v, i) => [v - out[i], i]).sort((a, b) => b[0] - a[0]);
  for (let k = 0, left = 100 - out.reduce((a, b) => a + b, 0); k < left; k++) out[order[k % order.length][1]]++;
  return out;
}
