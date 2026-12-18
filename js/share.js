// Κοινοποίηση: ανοίγει πάντα το δικό μας παράθυρο, για να ορίζουμε εμείς τη σειρά (πρώτο το Instagram).
// Το παράθυρο της συσκευής μένει στο «Περισσότερα», όπου υπάρχει (κινητά και αρκετοί browsers, μόνο με https).
// Το Instagram δεν δέχεται link από site: αντιγράφουμε το link και ανοίγουμε τα μηνύματά του για επικόλληση.
export const SHARE_ICON = '<svg class="sh" viewBox="0 0 20 22" aria-hidden="true"><path d="M10 14V2M5.5 6.2 10 1.8l4.5 4.4M5 9.5H2.5V20h15V9.5H15"/></svg>';
// Πρώτα όσα στέλνουν προσωπικό μήνυμα σε φίλο, μετά τα δημόσια (Facebook, X).
// Το Messenger ανοίγει με link μόνο στο κινητό με την εφαρμογή. Σε υπολογιστή θέλει Facebook app id, οπότε εκεί δεν φαίνεται.
const phone = matchMedia('(pointer:coarse)').matches;
const APPS = [
  ...(phone ? [['Messenger', u => `fb-messenger://share/?link=${u}`]] : []),
  ['Viber', (u, t) => `viber://forward?text=${t}%20${u}`],
  ['WhatsApp', (u, t) => `https://wa.me/?text=${t}%20${u}`],
  ['Facebook', u => `https://www.facebook.com/sharer/sharer.php?u=${u}`],
  ['X', (u, t) => `https://twitter.com/intent/tweet?text=${t}&url=${u}`],
  ...(phone ? [] : [['Email', (u, t) => `mailto:?subject=${t}&body=${u}`]]),
];
export function share(title, url) {
  (window.__awards?.shadow || document).querySelector('.share')?.remove();
  const d = document.createElement('dialog'), u = encodeURIComponent(url), t = encodeURIComponent(title); d.className = 'share'; d.setAttribute('aria-label', 'Στείλ’ το');
  d.innerHTML = `<div class="box"><div class="hd"><h2></h2><button type="button" class="x" aria-label="Κλείσιμο"><svg viewBox="0 0 18 18" aria-hidden="true"><path d="m2 2 14 14M16 2 2 16"/></svg></button></div>
    <div class="apps"><button type="button" class="ig">Instagram</button>${APPS.map(([n, f]) => `<a href="${f(u, t)}" ${/^https/.test(f(u, t)) ? 'target="_blank" rel="noopener"' : ''}>${n}</a>`).join('')}${navigator.share ? '<button type="button" class="more">Περισσότερα</button>' : ''}</div>
    <div class="igo" hidden><p role="status"></p><a href="https://www.instagram.com/direct/inbox/" target="_blank" rel="noopener">Άνοιξε το Instagram</a></div>
    <div class="copy"><input readonly aria-label="Link"><button type="button">Αντιγραφή</button></div></div>`;
  d.querySelector('h2').textContent = 'Στείλ’ το'; const inp = d.querySelector('input'), cp = d.querySelector('.copy button'); inp.value = url;
  const copy = async () => { try { await navigator.clipboard.writeText(url); return true; } catch { inp.select(); return document.execCommand('copy'); } };
  cp.onclick = async () => { const ok = await copy(); cp.textContent = ok ? 'Αντιγράφηκε' : 'Κράτα πατημένο'; if (!ok) inp.select(); };
  d.querySelector('.ig').onclick = async () => {
    const ok = await copy(), go = d.querySelector('.igo'); go.hidden = false;
    go.querySelector('p').textContent = ok ? 'Το link αντιγράφηκε. Διάλεξε σε ποιον θα το στείλεις και κάνε επικόλληση.' : 'Αντίγραψε το link από κάτω και κάνε επικόλληση στο Instagram.';
  };
  d.querySelector('.more')?.addEventListener('click', () => navigator.share({ title, text: title, url }).then(() => d.close(), () => {}));
  d.onclick = e => { if (e.target === d || e.target.closest('.x,.apps a,.igo a')) d.close(); };
  d.onclose = () => d.remove(); (window.__awards?.el || document.getElementById('root') || document.body).append(d); d.showModal();
}
