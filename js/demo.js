// Πίνακας δοκιμής, μόνο στο demo/?test=1 (το σκέτο demo/ δεν τον δείχνει): αλλάζει την κατάσταση κάθε κατηγορίας και σβήνει τις δοκιμαστικές ψήφους
import { CATEGORIES } from './config.js';
import { status, setStatus, reset } from './votes-demo.js';
const d = document.createElement('details'), refresh = () => dispatchEvent(new Event('awards:refresh')); d.className = 'dev';
const draw = () => d.querySelectorAll('select').forEach(s => s.value = status(s.dataset.s));
d.innerHTML = `<summary>Δοκιμή</summary><p>Τα ποσοστά είναι ψεύτικα. Ό,τι αλλάζεις εδώ το βλέπεις μόνο εσύ.</p>${CATEGORIES.map(k => `<label>${String(k.no).padStart(2, '0')} ${k.title[0]}<select data-s="${k.slug}"><option value="locked">Κλειδωμένη</option><option value="open">Ανοιχτή</option><option value="closed">Έκλεισε</option></select></label>`).join('')}<button type="button">Από την αρχή</button>`;
d.onchange = e => { setStatus(e.target.dataset.s, e.target.value); refresh(); };
d.querySelector('button').onclick = () => { reset(CATEGORIES.map(k => k.slug)); draw(); refresh(); };
if (new URLSearchParams(location.search).get('test') === '1') { draw(); document.body.append(d); }
