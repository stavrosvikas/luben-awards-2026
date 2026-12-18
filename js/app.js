import { CATEGORIES, TONES } from './config.js';
import { scatter } from './scatter.js';
import { share, SHARE_ICON } from './share.js';
import { load, status as statusOf, myVote, cast, counts, percents } from './votes.js';
import { start, scan, burst } from './blobs.js';
import { makeLogo, unfold } from './logo.js';

const H = window.__awards?.shadow || document, app = H.getElementById('app'), root = H.getElementById('root') || document.documentElement, $ = (s, e = app) => e.querySelector(s);
// on luben.tv the app sits below the site header: scroll to the top of the app, not of the page, and never down on the first load
const toTop = () => { const t = root.getBoundingClientRect().top + scrollY; if (scrollY > t) scrollTo(0, t); };
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const U = s => s.replace(/([άέήόώΆΈΉΌΏ])([ιυ])/g, '$1$2\u0308').normalize('NFD').replace(/\u0301/g, '').normalize('NFC').toUpperCase();
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const status = k => statusOf(k.slug);
const no = k => String(k.no).padStart(2, '0');
const url = k => { const u = new URL(location.href); u.hash = ''; u.searchParams.delete('view'); k ? u.searchParams.set('k', k.slug) : u.searchParams.delete('k'); return u.pathname + u.search; };
const blob = (shape, tone, layer, css, rot = 0) => `<i class="blob" data-shape="${shape}" data-tone="${tone}" data-layer="${layer}" data-rot="${rot}" style="${css}"></i>`;
// μπαλάκι με αυτόματη θέση (scatter.js), n = αριθμός που δίνει θέση και μέγεθος
const ball = (n, tone, w, shape = 'ball') => blob(shape, tone, 'front', `width:calc(${w}*${(.8 + n * .37 % .55).toFixed(2)})`).replace('<i ', `<i data-ball="${n}" `);
const lines = a => a.map((l, i) => `<span class="line up ${i % 2 ? 't' : 'h'}">${esc(U(l))}</span>`).join('');
const LOCK = '<svg viewBox="0 0 22 26" aria-hidden="true"><rect x="2" y="11" width="18" height="13" rx="2"/><path d="M6 11V7a5 5 0 0 1 10 0v4"/></svg>';

// κάθε γραμμή γεμίζει το πλάτος αλλάζοντας το πλάτος των ίδιων των γραμμάτων
function fit(el) {
  for (const l of el.querySelectorAll('.line')) {
    const W = el.clientWidth - parseFloat(getComputedStyle(el).paddingLeft) * 2, fs = parseFloat(getComputedStyle(l).getPropertyValue('--px')) || 0;
    const base = fs || parseFloat(getComputedStyle(probe(el)).fontSize);
    l.style.width = 'max-content'; l.style.fontSize = base + 'px';
    const w = x => { l.style.fontVariationSettings = `'wdth' ${x}`; return l.getBoundingClientRect().width; };
    let lo = 100, hi = 1000;
    if (w(100) > W) l.style.fontSize = base * W / w(100) * .995 + 'px';
    else if (w(1000) > W) { for (let i = 0; i < 10; i++) { const m = (lo + hi) / 2; w(m) > W ? hi = m : lo = m; } w(lo); }
  }
}
function probe(el) { let p = el.querySelector('.probe'); if (!p) { p = document.createElement('i'); p.className = 'probe'; p.style.cssText = 'position:absolute;visibility:hidden;font-size:var(--fs)'; el.append(p); } return p; }
// στο κινητό δεν υπάρχει ποντίκι: οι χαρακτήρες σηκώνονται όταν η κάρτα φτάνει στη μέση της οθόνης
const mid = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('live', e.isIntersecting)), { rootMargin: '-42% 0px -42%' });
// ονόματα: ίδιο μέγεθος σε όλους, μικραίνει μόνο όσο χρειάζεται για να μη σπάει λέξη στη μέση
// true όταν το κείμενο πατάει στο περιθώριο της πινακίδας
const over = n => { const c = getComputedStyle(n), r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect();
  return c.writingMode === 'vertical-rl' ? b.height > n.clientHeight - parseFloat(c.paddingTop) * 2 + 1 : b.width > n.clientWidth - parseFloat(c.paddingLeft) * 2 + 1; };
// ζευγάρι («Α – Β»): κάθε άτομο έχει δικό του ταμπελάκι
const parts = t => t.split(' – ');
function fitNames() {
  const st = app.querySelector('.stage'); if (!st) return;
  const ns = [...st.querySelectorAll('.name')]; ns.forEach(n => n.style.fontSize = '');
  let px = parseFloat(getComputedStyle(ns[0]).fontSize);
  while (px > 9 && ns.some(over)) { px -= .25; ns.forEach(n => n.style.fontSize = px + 'px'); }
  // όνομα σε δύο γραμμές: το ταμπελάκι μαζεύεται στο πλάτος του κειμένου
  for (const n of ns) { n.style.width = ''; const c = getComputedStyle(n); if (c.writingMode === 'vertical-rl') continue; const r = document.createRange(); r.selectNodeContents(n); if (r.getClientRects().length > 1) n.style.width = Math.ceil(r.getBoundingClientRect().width + parseFloat(c.paddingLeft) * 2 + .5) + 'px'; }
}
// κλειστή κάρτα: το κολάζ ανεβαίνει τόσο, ώστε οι μπάρες να πατάνε μόνο στο κάτω 13% του και ποτέ σε πρόσωπο
const lift = () => app.querySelectorAll('.card.ended').forEach(c => { const l = c.querySelector('.lineup'); l.style.marginBottom = c.querySelector('.res').offsetHeight + 14 - Math.round(l.offsetHeight * .13) + 'px'; });
const fitAll = () => { app.querySelectorAll('[data-fit]').forEach(fit); fitNames(); lift(); scatter(app); };
document.fonts.addEventListener?.('loadingdone', () => fitAll());

// οι λωρίδες έχουν και δεύτερη, πιο ψηλή εικόνα για στενές οθόνες
const pic = (n, cls = '', alt = '') => { const i = `<img class="${cls}${n.whole ? ' whole' : ''}${n.cover ? ' cover' : ''}${n.whole || n.tall || n.pop ? ' pop' : ''}" ${n.face ? `data-face="${n.face}"` : ''} src="${n.img}" alt="${esc(alt)}" decoding="async"${alt ? ' loading="lazy"' : ''}${n.tall ? ` style="--y:${n.y}%;--yt:${n.yt}%"` : n.cover ? ` style="object-position:${n.cover}"` : ''}>`; return n.tall ? `<picture><source media="(max-width:599px)" srcset="${n.tall}">${i}</picture>` : i; };

// χρώμα για τις μπάρες του browser στο κινητό. Το meta μπαίνει ξανά από την αρχή, γιατί κάποιοι browsers
// δεν προσέχουν την αλλαγή τιμής και κρατάνε το χρώμα της προηγούμενης οθόνης
function chrome(c) {
  root.style.backgroundColor = c;
  document.querySelectorAll('meta[name=theme-color]').forEach(m => m.remove());
  document.head.append(Object.assign(document.createElement('meta'), { name: 'theme-color', content: c }));
}

// αποτέλεσμα: όλοι με σειρά, μπάρα στο χρώμα της κατηγορίας και σημάδι στη δική σου ψήφο
// ο πρώτος σε ψήφους, ή -1 αν δεν υπάρχει καμία ψήφος (δεν βγάζουμε ποτέ νικητή από άδεια νούμερα)
const leader = c => Math.max(...c) > 0 ? c.indexOf(Math.max(...c)) : -1;
const results = (k, c, mine) => { const p = percents(c); return k.nominees.map(x => x.id).sort((a, b) => c[b] - c[a]).map(id => `<li style="--p:${p[id]}"><span class="who">${esc(k.nominees[id].name.replace(" – ", "\u00a0– "))}${id === mine ? ' <em>Η ψήφος σου</em>' : ''}</span><span class="v">${p[id]}%</span><i class="b"></i></li>`).join(''); };

async function hub() {
  root.classList.remove('in'); root.style.removeProperty('--tone'); root.style.removeProperty('--hi'); chrome('#000000'); document.title = 'Luben Awards 2026';
  const open = CATEGORIES.filter(k => status(k) === 'open'), next = open.find(k => myVote(k.slug) === null);
  const shown = CATEGORIES.filter(k => status(k) !== 'locked'), cards = [];
  for (const k of CATEGORIES) {
    const s = status(k);
    if (s === 'locked') { cards.push(`<div class="card panel off"><div class="row"><span>Κλειδωμένη</span>${LOCK}</div><span class="big">${no(k)}</span></div>`); continue; }
    const mine = myVote(k.slug), c = s === 'closed' ? await counts(k.slug, k.nominees.length) : null, top = c ? leader(c) : -1;
    const figs = k.nominees;
    cards.push(`<a class="card panel on ${c ? 'ended' : ''} ${shown.length % 2 && k === shown.at(-1) ? 'wide' : ''}" href="${url(k)}" data-go data-mask="card" style="--tone:${TONES[k.tone]}">
      <div class="top"><span class="no">${no(k)}</span><span class="go">${c ? `${LOCK}<span class="sr">Η ψηφοφορία έκλεισε</span>` : mine === null ? 'Ψήφισε' : 'Ψήφισες'}</span></div>
      <h2 class="head" data-fit style="--fs:clamp(50px,13vw,84px)">${lines(k.title)}</h2>
      ${k.look !== 'strips' ? `<div class="lineup col"><img src="${window.__awards?.base || ''}img/hub/${top >= 0 ? `win/${k.slug}-${top}` : k.slug}.webp" data-faces="${k.slug}" width="1500" height="1080" loading="lazy" decoding="async" alt="${c ? '' : esc(k.nominees.map(n => n.name).join(', '))}"></div>` : `<div class="lineup ${k.look || ''}" style="--n:${figs.length}">${figs.map(n => pic(n, top >= 0 ? (n.id === top ? '' : 'lost') : n.id === mine ? 'mine' : '', n.name)).join('')}</div>`}
      ${c ? `<ol class="res">${results(k, c, mine)}</ol>` : ''}${blob(k.shape, k.tone, 'back', 'width:min(124%,640px);left:50%;top:0;translate:-50% 0', k.no * 23)}${ball(k.no, k.hi, '46px')}</a>`);
  }
  app.innerHTML = `<div class="hub"><header class="hero"><h1 class="logo"></h1>
    ${next ? `<a class="btn" href="${url(next)}" data-go>Ψήφισε τώρα</a>` : open.length ? '<button type="button" class="btn" data-cats>Δες τις κατηγορίες</button>' : ''}
    ${blob('worm', 'green', 'back', 'width:clamp(190px,30vw,400px);left:-7%;top:8%', 10)}${blob('web', 'pink', 'back', 'width:clamp(200px,32vw,430px);right:-9%;top:3%', -8)}
    ${blob('flower', 'lilac', 'back', 'width:clamp(190px,30vw,400px);left:-6%;bottom:3%', 20)}${blob('jack', 'orange', 'back', 'width:clamp(150px,23vw,310px);right:-2%;bottom:6%')}
    ${blob('ball', 'green', 'front', 'width:clamp(34px,4.6vw,64px);left:48%;top:7%')}${blob('ball', 'orange', 'front', 'width:clamp(26px,3.2vw,44px);left:30%;bottom:9%')}${blob('ribbon', 'peach', 'front', 'width:clamp(110px,15vw,210px);left:56%;bottom:12%', -14)}</header>
    <div class="ads"><slot name="hub"></slot></div><section class="cats" id="cats" aria-label="Κατηγορίες">${cards.join('')}</section></div>`;
  unfold(makeLogo($('.logo')), true);
}

const bar = k => `<nav class="bar panel"><a class="back" href="${url()}" data-go aria-label="Όλες οι κατηγορίες"><svg viewBox="0 0 20 18" aria-hidden="true"><path d="M9 2 2 9l7 7M2 9h17"/></svg><span>Όλες</span></a><a class="mark" href="${url()}" data-go></a><span class="cnt">${no(k)}/${CATEGORIES.length}</span></nav>`;

async function category(k) {
  const s = status(k), n = k.nominees.length;
  root.classList.add('in'); const tone = s === 'locked' ? '#2a2a2a' : TONES[k.tone]; root.style.setProperty('--tone', tone); chrome(tone); root.style.setProperty('--hi', TONES[k.hi]);
  document.title = (s === 'locked' ? 'Κατηγορία ' + no(k) : k.title.join(' ')) + ' | Luben Awards 2026';
  if (s === 'locked') {
    app.innerHTML = `<div class="cat" style="grid-template-rows:auto 1fr">${bar(k)}<section class="lockd panel"><span class="big">${no(k)}</span><h1 style="font-size:24px">Η κατηγορία είναι ακόμη κλειδωμένη</h1><a class="btn" href="${url()}" data-go>Δες τις ανοιχτές</a></section></div>`;
    return;
  }
  const title = `<h1 class="title panel" data-fit>${lines(k.title)}</h1>`;
  // κρυφό: ?k=slug&view=nikitis, ο νικητής μεγάλος για την τελική ανακοίνωση. Ανοίγει μόνο όταν έχει κλείσει η κατηγορία
  if (s === 'closed' && new URLSearchParams(location.search).get('view') === 'nikitis' && leader(await counts(k.slug, n)) >= 0) {
    const c = await counts(k.slug, n), w = k.nominees[leader(c)];
    app.innerHTML = `<div class="cat">${bar(k)}${title}<div class="win"><section data-mask="base" class="champ panel ${k.look || ''}">${pic(w)}<div class="txt" data-fit><span class="lbl">Νικητής</span>${parts(w.name).map(t => `<span class="line h up">${esc(U(t))}</span>`).join('')}</div>
      ${blob(k.shape, k.tone, 'back', 'width:min(112%,620px);left:50%;top:50%;translate:-50% -50%', k.no * 23)}${ball(k.no, k.hi, '74px')}${ball(k.no + 14, k.hi, '110px', 'jack')}</section>
      <ol class="rank res panel">${results(k, c, myVote(k.slug))}</ol></div>${after(k)}</div>`;
    return;
  }
  const mine = myVote(k.slug);
  app.innerHTML = `<form class="cat">${bar(k)}${title}
    <div role="radiogroup" data-mask="base" class="stage panel cols${n === 3 ? 3 : 2} n${n} ${k.look || ''}" style="--cols:${n === 3 ? 3 : 2};--n:${n}" aria-label="Υποψήφιοι">
    ${k.nominees.map(x => `<label class="nom" data-id="${x.id}" style="--i:${x.id}"><span class="clip"><span class="fill"></span>${pic(x)}<span class="fill tint"></span></span><input type="radio" name="n" value="${x.id}"><i class="br"></i><span class="tags"><span class="tag won">Νικητής</span><span class="tag my">Η ψήφος σου</span></span>
      <span class="txt"><span class="pct" aria-hidden="true"></span><span class="names">${(x.flip ? parts(x.name).reverse() : parts(x.name)).map(t => `<span class="name up">${esc(U(t))}</span>`).join(' ')}</span></span></label>`).join('')}
    ${blob(k.shape, k.tone, 'back', `width:min(${n === 2 ? 118 : 104}%,640px);left:50%;top:46%;translate:-50% -50%`, k.no * 23)}${ball(k.no + 20, k.hi, 'clamp(38px,9vw,70px)')}${ball(k.no + 43, k.tone, 'clamp(24px,5.5vw,42px)')}</div>
    <div class="foot sticky"><button class="btn main" disabled>Διάλεξε υποψήφιο</button></div></form>`;
  const form = $('form'), stage = $('.stage'), btn = $('.main');
  if (mine !== null || s === 'closed') return reveal(k, mine, await counts(k.slug, n), false);
  form.onchange = () => { stage.classList.add('picked'); btn.disabled = false; const nm = k.nominees[form.n.value].name; btn.textContent = nm.length > 24 ? 'Ψήφισε' : 'Ψήφισε: ' + nm; };
  form.onsubmit = async e => {
    e.preventDefault(); if (btn.disabled) return; const id = +form.n.value; btn.disabled = true; btn.textContent = 'Μετράμε την ψήφο σου';
    try { const c = await cast(k.slug, id, n); if (form.isConnected) reveal(k, myVote(k.slug) ?? id, c, true); }
    catch (err) {
      if (err.closed) { btn.textContent = 'Η ψηφοφορία έκλεισε'; setTimeout(sync, 1400); return; }
      btn.disabled = false; btn.textContent = 'Δεν πέρασε η ψήφος. Ξαναδοκίμασε'; }
  };
}
function reveal(k, mine, c, live) {
  const p = percents(c), stage = $('.stage'), t0 = performance.now(), dur = live && !still ? 1500 : 0;
  stage.classList.remove('picked'); stage.classList.add('done');
  // η ψήφος δεν αλλάζει: τα κουμπιά σβήνουν τελείως, αλλιώς το κλικ σε άλλον τον έβαφε σαν επιλεγμένο
  stage.querySelectorAll('input').forEach(i => { i.checked = false; i.disabled = true; });
  // κλειστή ψηφοφορία: έγχρωμος μόνο ο νικητής
  const top = status(k) === 'closed' ? leader(c) : -1; stage.classList.toggle('over', top >= 0);
  const set = e => stage.querySelectorAll('.nom').forEach(el => {
    const v = p[+el.dataset.id] * e, o = el.querySelector('.pct'); o.innerHTML = `${Math.round(v)}<small>%</small>`;
    // όσο περισσότερες ψήφοι, τόσο πιο χοντρό και φαρδύ το νούμερο
    o.style.fontWeight = Math.round(180 + Math.min(1, v / 50) * 820); o.style.fontVariationSettings = `'wdth' ${Math.round(150 + Math.min(1, v / 60) * 300)}`;
  });
  stage.querySelectorAll('.nom').forEach(el => { const id = +el.dataset.id; el.classList.toggle('mine', id === mine); el.classList.toggle('winner', id === top); el.setAttribute('aria-label', `${k.nominees[id].name}: ${p[id]}%${id === top ? ', νικητής' : ''}${id === mine ? ', η ψήφος σου' : ''}`); void el.offsetWidth; el.style.setProperty('--p', p[id]); });
  (function go(t) { const x = dur ? Math.min(1, Math.max(0, (t - t0) / dur)) : 1; set(1 - Math.pow(1 - x, 4)); if (x < 1 && stage.isConnected) requestAnimationFrame(go); })(t0);
  if (live) { const r = stage.querySelector('.mine').getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height * .6, k.tone, Math.min(90, innerWidth * .16)); }
  $('.foot').outerHTML = after(k);
}
function after(k) {
  const rest = CATEGORIES.filter(x => x !== k && status(x) === 'open' && myVote(x.slug) === null), nx = rest.find(x => x.no > k.no) || rest[0];
  return `<div class="ads"><slot name="result"></slot></div><div class="foot two sticky"><a class="btn main" href="${url(nx)}" data-go>${nx ? 'Επόμενη κατηγορία' : 'Όλες οι κατηγορίες'}</a><button type="button" class="btn" data-share="${k.slug}">${SHARE_ICON}Στείλ’ το</button></div>`;
}
function send(slug) {
  const k = CATEGORIES.find(x => x.slug === slug), link = new URL(url(k), location.href);
  share(k.title.join(' ') + ' | Luben Awards 2026', link.href);
}

async function route(top = true) {
  shownState = seen();
  const k = CATEGORIES.find(x => x.slug === new URLSearchParams(location.search).get('k'));
  await (k ? category(k) : hub()); const mark = $('.mark'); if (mark) { const L = makeLogo(mark, { small: true }); if (top) unfold(L); } fitAll(); if (top) toTop(); scan(); mid.disconnect(); app.querySelectorAll('.card.on').forEach(c => mid.observe(c));
}
H.addEventListener('click', e => {
  if (e.target.closest('[data-cats]')) return H.getElementById('cats').scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
  const s = e.target.closest('[data-share]'); if (s) return send(s.dataset.share);
  const a = e.target.closest('a[data-go]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault(); history.pushState(null, '', a.getAttribute('href')); route();
});
addEventListener('popstate', () => { H.querySelector('.share')?.close(); route(); });
// ξαναστήνουμε όταν αλλάζει το πλάτος της σελίδας, και όχι μόνο του παραθύρου: στο luben.tv το πλαϊνό μενού ανοίγει και στενεύει τη σελίδα χωρίς resize
let rw = 0; new ResizeObserver(() => { const w = app.clientWidth; if (w && w !== rw) { const first = !rw; rw = w; if (!first) fitAll(); } }).observe(app);

// άνοιξε ή έκλεισε κάποια κατηγορία όσο η σελίδα ήταν ανοιχτή; Ξαναζωγραφίζουμε μόνο αν άλλαξε κάτι που φαίνεται τώρα
const seen = () => { const k = new URLSearchParams(location.search).get('k'); return CATEGORIES.filter(x => !k || x.slug === k).map(status).join(); };
let shownState = '';
async function sync() { await load(); if (seen() !== shownState) route(false); }
setInterval(() => { if (!document.hidden) sync(); }, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });
addEventListener('awards:refresh', () => route(false));
history.scrollRestoration = 'manual';
root.classList.add('asty');
start(H.getElementById('back'), H.getElementById('front'));
document.fonts.load("500 20px HN", 'Αa').catch(() => {}).then(load).then(() => route());
