'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const eur = n => n.toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });
const FREE = 50, SHIP = 4.9, SCONTO = .1, MAXQ = 10;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const S = { prodotti: [], cat: 'Tutti', q: '', sort: 'default', cart: [], user: null };
try { S.cart = JSON.parse(localStorage.getItem('locoia_cart')) || []; } catch { S.cart = []; }
try { S.user = JSON.parse(localStorage.getItem('locoia_user')); } catch { S.user = null; }
if (!S.user || typeof S.user.nome !== 'string') S.user = null;
const save = () => { try { localStorage.setItem('locoia_cart', JSON.stringify(S.cart)); } catch {} };
const saveUser = () => { try { localStorage.setItem('locoia_user', JSON.stringify(S.user)); } catch {} };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const prod = id => S.prodotti.find(p => p.id === id);

const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: .12 });
const observe = r => $$('.reveal:not(.in)', r).forEach(el => io.observe(el));

const cio = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  cio.unobserve(e.target);
  const el = e.target, t = +el.dataset.count, s = el.dataset.suffix || '', t0 = performance.now();
  const f = now => {
    const p = reduce ? 1 : Math.min((now - t0) / 1800, 1);
    el.textContent = Math.round(t * (1 - Math.pow(1 - p, 4))) + s;
    if (p < 1) requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}), { threshold: .6 });
$$('[data-count]').forEach(el => cio.observe(el));

const m = { x: 0, y: 0, cx: 0, cy: 0 };
let sy = scrollY;
const bag = $('#bag'), front = $('#front'), r1 = $('#r1'), r2 = $('#r2'), floor = $('#floor'), par = $$('[data-speed]');
addEventListener('mousemove', e => { m.x = e.clientX / innerWidth - .5; m.y = e.clientY / innerHeight - .5; }, { passive: true });
addEventListener('scroll', () => { sy = scrollY; $('#hd').classList.toggle('sc', sy > 40); }, { passive: true });
const faces = [['front', 0, 0, 1], ['back', 0, 0, -1], ['left', -1, 0, 0], ['right', 1, 0, 0], ['top', 0, -1, 0], ['bottom', 0, 1, 0]].map(([c, ...n]) => [$('.bag .' + c), ...n]);
function light(rx, ry) {
  const sa = Math.sin(rx), ca = Math.cos(rx), sb = Math.sin(ry), cb = Math.cos(ry);
  faces.forEach(([el, x, y, z]) => {
    const x1 = x * cb + z * sb, z1 = z * cb - x * sb, y2 = y * ca - z1 * sa, z2 = y * sa + z1 * ca;
    el.style.setProperty('--b', (.5 + .7 * Math.max(0, -.45 * x1 - .55 * y2 + .7 * z2)).toFixed(3));
  });
  front.style.setProperty('--mx', 50 - sb * 80 + '%');
  front.style.setProperty('--my', 30 - sa * 60 + '%');
}
const spin = { a: 0, v: 0, x: 0, on: false }, stage = $('.stage');
stage.addEventListener('pointerdown', e => { spin.on = true; spin.x = e.clientX; spin.v = 0; stage.setPointerCapture(e.pointerId); stage.classList.add('drag'); });
stage.addEventListener('pointermove', e => { if (!spin.on) return; spin.v = (e.clientX - spin.x) * .5; spin.x = e.clientX; spin.a += spin.v; });
['pointerup', 'pointercancel'].forEach(n => stage.addEventListener(n, () => { spin.on = false; stage.classList.remove('drag'); }));
let lastSy = -1;
const t0 = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  const on = sy < innerHeight * 1.5;
  if (!on && sy === lastSy) return;
  lastSy = sy;
  m.cx += (m.x - m.cx) * .08; m.cy += (m.y - m.cy) * .08;
  if (on) {
    if (!spin.on) {
      spin.a += spin.v; spin.v *= .95;
      if (Math.abs(spin.v) < .3) spin.a += (Math.round(spin.a / 360) * 360 - spin.a) * .05;
    }
    const t = now / 1000, intro = (1 - Math.min((now - t0) / 1800, 1)) ** 4, bob = Math.sin(t * 1.3) * 7;
    const ax = -m.cy * 22 - 8 + Math.cos(t * .7) * 2.5, ay = m.cx * 50 + sy * .16 - 22 + Math.sin(t * .45) * 8 - intro * 320 + spin.a, ry = ay * Math.PI / 180;
    bag.style.transform = `translate3d(0,${bob - intro * 90 - sy * .1}px,0) rotateX(${ax}deg) rotateY(${ay}deg)`;
    floor.style.transform = `translate3d(0,${-sy * .1}px,0) scale(${(Math.abs(Math.cos(ry)) * 220 + Math.abs(Math.sin(ry)) * 90) / 220 * (1 - intro * .4)},${1 + bob * .012})`;
    floor.style.opacity = ((.8 + bob * .02) * (1 - intro)).toFixed(3);
    light(ax * Math.PI / 180, ry);
    r1.style.transform = `translate3d(${-m.cx * 70}px,${-m.cy * 50}px,0) rotateX(${68 + m.cy * 20}deg)`;
    r2.style.transform = `translate3d(${m.cx * 40}px,${m.cy * 30}px,0) rotateX(${74 - m.cy * 15}deg) rotateZ(${sy * .05}deg)`;
  }
  par.forEach(el => {
    const r = el.closest('section').getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    el.style.transform = `translate3d(0,${(-r.top * el.dataset.speed).toFixed(1)}px,0)`;
  });
}
if (!reduce) requestAnimationFrame(loop);

function tilt(el, max = 10) {
  let raf = 0, ev;
  el.addEventListener('mousemove', e => {
    ev = e; if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const r = el.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
      el.style.setProperty('--rx', ((.5 - y) * max) + 'deg');
      el.style.setProperty('--ry', ((x - .5) * max) + 'deg');
      el.style.setProperty('--mx', x * 100 + '%');
      el.style.setProperty('--my', y * 100 + '%');
    });
  });
  el.addEventListener('mouseleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
}

document.addEventListener('mousemove', e => {
  const b = e.target.closest && e.target.closest('.magnetic');
  if (!b || reduce) return;
  const r = b.getBoundingClientRect();
  b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)`;
});
document.addEventListener('mouseout', e => {
  const b = e.target.closest && e.target.closest('.magnetic');
  if (b && !b.contains(e.relatedTarget)) b.style.transform = '';
});

const img = (p, alt = p.nome) => `<img src="${esc(p.immagine)}" alt="${esc(alt)}" loading="lazy" onerror="this.onerror=null;this.src='img/placeholder.svg'">`;
const meta = p => esc(p.categoria + (p.tostatura !== 'N/A' ? ', tostatura ' + p.tostatura.toLowerCase() : ''));
const cardHTML = (p, i) => `<div class="cell reveal" style="--d:${(i % 4) * .07}s"><article class="card" tabindex="0" role="button" data-id="${p.id}" aria-label="Dettagli di ${esc(p.nome)}"><div class="ph">${img(p, '')}${p.disponibile ? '' : '<span class="tag">Esaurito</span>'}</div><div class="cb"><p class="cat-l">${meta(p)}</p><h3>${esc(p.nome)}</h3><p class="note">${esc(p.note_degustazione)}</p><p class="pr">${eur(p.prezzo)}</p></div></article></div>`;

function view() {
  const q = S.q.trim().toLowerCase();
  const l = S.prodotti.filter(p => (S.cat === 'Tutti' || p.categoria === S.cat) && (!S.disp || p.disponibile) &&
    (p.nome + ' ' + p.note_degustazione + ' ' + p.descrizione).toLowerCase().includes(q));
  if (S.sort === 'default') l.sort((a, b) => b.disponibile - a.disponibile);
  if (S.sort === 'asc') l.sort((a, b) => a.prezzo - b.prezzo);
  if (S.sort === 'desc') l.sort((a, b) => b.prezzo - a.prezzo);
  if (S.sort === 'nome') l.sort((a, b) => a.nome.localeCompare(b.nome, 'it'));
  const g = $('#catalogo-grid');
  g.innerHTML = l.length ? l.map(cardHTML).join('') : '<p class="vuoto">Nessun prodotto trovato. Prova un altro termine o cambia categoria.</p>';
  $$('.card', g).forEach(c => tilt(c));
  observe(g);
}
const ind = b => { const i = $('#ind'); i.style.width = b.offsetWidth + 'px'; i.style.transform = `translateX(${b.offsetLeft}px)`; };
const placeInd = () => ind($('.fb.on'));
addEventListener('resize', placeInd);
addEventListener('load', placeInd);
$('#q').addEventListener('input', e => {
  S.q = e.target.value; view();
  const top = $('#catalogo').getBoundingClientRect().top;
  if (top > innerHeight / 2 || top < -innerHeight) $('#catalogo').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
});
$('#ord').addEventListener('change', e => { S.sort = e.target.value; view(); });
$('#disp').addEventListener('change', e => { S.disp = e.target.checked; view(); });

let lastF = null;
function openEl(s) {
  const el = $(s);
  lastF = document.activeElement;
  el.classList.add('open'); $('#ov').classList.add('open'); document.body.classList.add('lock');
  setTimeout(() => { const f = $('button,input', el); if (f) f.focus({ preventScroll: true }); }, 60);
}
function closeAll() {
  $$('.modal.open,.drawer.open,.ov.open').forEach(e => e.classList.remove('open'));
  document.body.classList.remove('lock');
  if (/^#prodotto-/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
  if (lastF && lastF.focus) lastF.focus({ preventScroll: true });
}

function openProduct(id) {
  const p = prod(id); if (!p) return;
  const lab = p.categoria === 'Accessori' ? 'Variante' : 'Macinatura';
  $('#pm-body').innerHTML = `<div class="pi">${img(p)}</div><div class="pt"><p class="cat-l">${meta(p)}</p><h2>${esc(p.nome)}</h2><p>${esc(p.descrizione)}</p><dl><dt>Note di degustazione</dt><dd>${esc(p.note_degustazione)}</dd></dl><label class="f"><span>${lab}</span><select id="pv">${p.varianti.map(v => `<option>${esc(v)}</option>`).join('')}</select></label><label class="f"><span>Quantità</span><input id="pq" type="number" min="1" max="${MAXQ}" value="1" inputmode="numeric"></label><p class="pr big">${eur(p.prezzo)}</p><button class="btn magnetic" id="padd" data-id="${p.id}" ${p.disponibile ? '' : 'disabled'}>${p.disponibile ? 'Aggiungi al carrello' : 'Non disponibile'}</button></div>`;
  openEl('#pm');
  history.replaceState(null, '', '#prodotto-' + p.id);
}

const count = () => S.cart.reduce((a, i) => a + i.q, 0);
const sub = () => S.cart.reduce((a, i) => a + i.q * (prod(i.id) ? prod(i.id).prezzo : 0), 0);
const disc = () => S.user && !S.user.usato ? Math.round(sub() * SCONTO * 100) / 100 : 0;
const net = () => sub() - disc();
const shipping = () => { const s = net(); return s > 0 && s < FREE ? SHIP : 0; };
const total = () => net() + shipping();

function add(id, v, q = 1) {
  q = Math.min(Math.max(Math.floor(q) || 1, 1), MAXQ);
  const it = S.cart.find(x => x.id === id && x.v === v);
  it ? it.q = Math.min(it.q + q, MAXQ) : S.cart.push({ id, v, q });
  save(); renderCart();
  const a = $('#annuncio');
  a.textContent = '';
  setTimeout(() => { a.textContent = `${prod(id).nome} aggiunto al carrello`; }, 100);
}
function renderCart() {
  const n = count(), s = sub(), b = $('#badge');
  b.textContent = n; b.classList.toggle('on', n > 0);
  $('#ci').innerHTML = S.cart.length ? S.cart.map((i, k) => {
    const p = prod(i.id); if (!p) return '';
    return `<li class="ci"><img src="${esc(p.immagine)}" alt="" onerror="this.onerror=null;this.src='img/placeholder.svg'"><div><h4>${esc(p.nome)}</h4><p>${esc(i.v)}</p><div class="qty"><button data-a="dec" data-k="${k}" aria-label="Diminuisci quantità">−</button><span>${i.q}</span><button data-a="inc" data-k="${k}" aria-label="Aumenta quantità" ${i.q >= MAXQ ? 'disabled' : ''}>+</button></div></div><div class="r"><b>${eur(p.prezzo * i.q)}</b><button class="lnk" data-a="del" data-k="${k}">Rimuovi</button></div></li>`;
  }).join('') : '<li class="vuoto">Il carrello è vuoto. Scegli un caffè dal catalogo.<br><a class="btn" href="#catalogo" data-close>Vai al catalogo</a></li>';
  const d = disc(), miss = FREE - net();
  $('#bar i').style.width = Math.min(net() / FREE * 100, 100) + '%';
  $('#ship').textContent = s === 0 ? `Spedizione gratuita da ${eur(FREE)}` : miss > 0 ? `Ti mancano ${eur(miss)} per la spedizione gratuita` : 'Spedizione gratuita sbloccata';
  $('#sub').textContent = eur(s);
  $('#promo').hidden = !!S.user;
  $('#dsc-row').hidden = !d;
  $('#dsc').textContent = '−' + eur(d);
  $('#shp').textContent = s === 0 ? '—' : shipping() ? eur(SHIP) : 'Gratuita';
  $('#tot').textContent = eur(total());
  $('#go').disabled = !n;
}

document.addEventListener('click', e => {
  const t = e.target;
  if (t.closest('[data-close]') || t.id === 'ov') return closeAll();
  const c = t.closest('.card'); if (c) return openProduct(+c.dataset.id);
  const fb = t.closest('.fb');
  if (fb) { S.cat = fb.dataset.c; $$('.fb').forEach(x => { x.classList.toggle('on', x === fb); x.setAttribute('aria-pressed', x === fb); }); ind(fb); return view(); }
  const pa = t.closest('#padd');
  if (pa) { add(+pa.dataset.id, $('#pv').value, +$('#pq').value); closeAll(); return openEl('#drawer'); }
  if (t.closest('#cartbtn')) return openEl('#drawer');
  if (t.closest('#subbtn')) return openEl('#is');
  if (t.closest('#is-out')) return logout();
  if (t.closest('#promo-go')) { closeAll(); return openEl('#is'); }
  if (t.closest('#go')) {
    $('#ck-tot').textContent = eur(total());
    $('#ck-dsc').hidden = !disc();
    $('#ck-dsc').textContent = `Sconto benvenuto del 10% applicato: −${eur(disc())}`;
    $('#ck-form-wrap').hidden = false; $('#ck-ok').hidden = true;
    const f = $('#ckf');
    if (S.user && !f.nome.value) f.nome.value = S.user.nome;
    if (S.user && !f.email.value) f.email.value = S.user.email;
    closeAll(); return openEl('#ck');
  }
  const a = t.closest('[data-a]');
  if (a) {
    const k = +a.dataset.k, it = S.cart[k]; if (!it) return;
    if (a.dataset.a === 'inc' && it.q < MAXQ) it.q++;
    if (a.dataset.a === 'dec') it.q--;
    if (a.dataset.a === 'del' || it.q < 1) S.cart.splice(k, 1);
    save(); renderCart();
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeAll();
  const box = $('.modal.open,.drawer.open');
  if (e.key === 'Tab' && box) {
    const fs = $$('button:not([disabled]),a[href],input,select', box).filter(x => x.offsetParent);
    const first = fs[0], last = fs[fs.length - 1];
    if (!box.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('card')) { e.preventDefault(); openProduct(+e.target.dataset.id); }
});

const R = {
  nome: [v => v.trim().length >= 3, 'Inserisci nome e cognome'],
  email: [v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), 'Inserisci un indirizzo email valido'],
  indirizzo: [v => v.trim().length >= 6, 'Inserisci via e numero civico'],
  citta: [v => v.trim().length >= 2, 'Inserisci la città'],
  cap: [v => /^\d{5}$/.test(v), 'Il CAP deve avere 5 cifre'],
  provincia: [v => /^[A-Z]{2}$/.test(v), 'Scrivi la sigla di 2 lettere, es. TN'],
  pagamento: [v => !!v, 'Scegli un metodo di pagamento']
};
function chk(el) {
  const [f, msg] = R[el.name], ok = f(el.value), box = el.parentElement, touched = el.dataset.t === '1';
  box.classList.toggle('ok', ok && touched);
  box.classList.toggle('ko', !ok && touched);
  $('small', box).textContent = !ok && touched ? msg : '';
  return ok;
}
$$('#ckf,#isf').forEach(f => f.addEventListener('input', e => {
  const el = e.target; if (!R[el.name]) return;
  if (el.name === 'cap') el.value = el.value.replace(/\D/g, '').slice(0, 5);
  if (el.name === 'provincia') el.value = el.value.replace(/[^a-z]/gi, '').toUpperCase().slice(0, 2);
  el.dataset.t = '1'; chk(el);
}));
$('#ckf').addEventListener('submit', e => {
  e.preventDefault();
  const res = $$('#ckf [name]').map(el => { el.dataset.t = '1'; return chk(el); });
  if (res.includes(false)) { const bad = $('#ckf .ko input,#ckf .ko select'); if (bad) bad.focus(); return; }
  $('#ck-n').textContent = 'LR-' + Date.now().toString(36).toUpperCase();
  const d = disc();
  $('#ck-save').hidden = !d;
  $('#ck-save').textContent = `Hai risparmiato ${eur(d)} con lo sconto di benvenuto.`;
  $('#ck-riep').innerHTML = S.cart.map(i => {
    const p = prod(i.id);
    return `<li><span>${i.q} × ${esc(p.nome)} <small>${esc(i.v)}</small></span><b>${eur(p.prezzo * i.q)}</b></li>`;
  }).join('') + `<li class="tot"><span>Totale pagato</span><b>${eur(total())}</b></li>`;
  if (d) { S.user.usato = true; saveUser(); renderUser(); }
  S.cart = []; save(); renderCart();
  $('#ck-form-wrap').hidden = true; $('#ck-ok').hidden = false;
  e.target.reset();
  $$('#ckf .f').forEach(x => x.classList.remove('ok', 'ko'));
  $$('#ckf [name]').forEach(el => delete el.dataset.t);
});

const firstName = () => S.user.nome.split(' ')[0];
function renderUser() {
  const u = S.user;
  $('#subbtn').textContent = u ? firstName() : 'Iscriviti';
  $('#is-form-wrap').hidden = !!u; $('#is-ok').hidden = !u;
  if (!u) return;
  $('#is-n').textContent = ', ' + firstName();
  $('#is-msg').textContent = u.usato ? 'Hai già usato lo sconto di benvenuto sul tuo primo ordine.' : 'Il 10% di sconto verrà applicato automaticamente al tuo primo ordine.';
}
$('#isf').addEventListener('submit', e => {
  e.preventDefault();
  const res = $$('#isf [name]').map(el => { el.dataset.t = '1'; return chk(el); });
  if (res.includes(false)) { const bad = $('#isf .ko input'); if (bad) bad.focus(); return; }
  S.user = { nome: e.target.nome.value.trim(), email: e.target.email.value.trim(), usato: false };
  saveUser(); renderUser(); renderCart();
});
function logout() {
  S.user = null;
  try { localStorage.removeItem('locoia_user'); } catch {}
  const f = $('#isf');
  f.reset();
  $$('.f', f).forEach(x => x.classList.remove('ok', 'ko'));
  $$('[name]', f).forEach(el => delete el.dataset.t);
  renderUser(); renderCart();
  f.nome.focus();
}

const testo = v => typeof v === 'string' && v.trim() !== '';
const valido = p => p && Number.isInteger(p.id) && testo(p.nome) && testo(p.categoria) &&
  typeof p.prezzo === 'number' && p.prezzo >= 0 && testo(p.immagine) && testo(p.descrizione) &&
  testo(p.note_degustazione) && testo(p.tostatura) && typeof p.disponibile === 'boolean' &&
  Array.isArray(p.varianti) && p.varianti.length > 0 && p.varianti.every(testo);
function carica(d) {
  if (!Array.isArray(d)) throw new Error('formato');
  const ok = d.filter(valido);
  if (ok.length < d.length) console.warn(`Catalogo: ${d.length - ok.length} prodotti ignorati perché incompleti`);
  return ok;
}

function fromHash() {
  const h = location.hash.match(/^#prodotto-(\d+)$/);
  if (h && prod(+h[1])) { closeAll(); openProduct(+h[1]); }
}
addEventListener('hashchange', fromHash);

observe(document);
renderUser();
renderCart();
fetch('json/prodotti.json')
  .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(d => { S.prodotti = carica(d); S.cart = S.cart.filter(i => prod(i.id)); save(); view(); renderCart(); fromHash(); })
  .catch(() => { $('#catalogo-grid').innerHTML = '<p class="vuoto">Impossibile caricare il catalogo. Apri il sito tramite un server locale (es. estensione Live Server o "python3 -m http.server"): fetch non funziona da file://.</p>'; });
