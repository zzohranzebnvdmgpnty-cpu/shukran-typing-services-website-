import { WebGLRenderer } from 'three';
import { shop, prices, ui, chapters } from './content.js';
import { createWorld } from './world.js';
import { S, clamp } from './util.js';
import { repaint } from './paper.js';
import { renderExtra, extraTitles } from './extra.js';

const $ = s => document.querySelector(s), root = document.documentElement, JOURNEY_SECONDS = 300;
const total = chapters.reduce((a, c) => a + c.len, 0); let acc = 0; chapters.forEach(c => { c.a = acc / total; acc += c.len; c.b = acc / total; });
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
let lang = store.get('lang') || (navigator.language?.startsWith('ar') ? 'ar' : 'en'), world, beats = [], railAt = -1, playing = false, sound = false;
const wa = t => `https://wa.me/${shop.phoneIntl}${t ? '?text=' + encodeURIComponent(t) : ''}`, tel = `tel:+${shop.phoneIntl}`, aed = n => n.toLocaleString('en-US');
const map = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(shop.mapQuery);
const calmWanted = matchMedia('(prefers-reduced-motion: reduce)');

function render() {
  const u = ui[lang], ar = lang === 'ar'; root.lang = lang; root.dir = ar ? 'rtl' : 'ltr'; if (world) world.env.side = ar ? -1 : 1;
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = u[e.dataset.t]);
  document.querySelectorAll('[data-tel]').forEach(e => e.href = tel); document.querySelectorAll('[data-wa]').forEach(e => { e.href = wa(); e.target = '_blank'; e.rel = 'noopener'; });
  { const id = ordering; ordering = undefined; setOrder(id || ''); } $('#lang').textContent = u.other; $('#lang').lang = ar ? 'en' : 'ar'; labels();
  const words = s => { const w = s.split(' '); return w.map((x, i) => `<span class="w" style="--i:${i}">${x}</span>`).join(' '); };
  $('#journey').innerHTML = chapters.map(c => c.beats.map(([, , en, a, o = {}], j) => {
    const s = ar ? a : en, p = o.price && prices.find(x => x.id === o.price), tag = o.h1 ? 'h1' : o.big ? 'h2' : 'p';
    return `<div class="beat${o.phone ? ' end' : ''}" data-c="${c.id}" data-j="${j}" style="--k:0;--n:${s.split(' ').length}"><${tag}>${words(s)}</${tag}>` +
      (o.small ? `<div class="small">${o.small[ar ? 1 : 0]}</div>` : '') + (p ? `<div class="cost"><small>${ar ? 'درهم' : 'AED'}</small><span data-n="${p.aed}">${aed(p.aed)}</span></div>` : '') +
      (o.sign ? `<div class="sig">${shop.owner}</div><div class="note">${shop.owner}${ar ? '، ' : ', '}${u.owner}</div>` : '') + (o.phone ? `<a class="tel" href="${tel}">${shop.phoneShown}</a>` : '') + '</div>';
  }).join('')).join('') + `<div id="hint">${u.scroll}</div>`;
  beats = [...document.querySelectorAll('.beat')].map(el => { const c = chapters.findIndex(x => x.id === el.dataset.c), b = chapters[c].beats[el.dataset.j]; return { el, c, a: b[0], b: b[1], n: el.querySelector('[data-n]'), sig: el.querySelector('.sig'), k: -1 }; });
  $('#prices').innerHTML = `<h2>${u.priceTitle}</h2>` + prices.map(p => `<div class="row"><h3>${p[lang]}</h3><b><small>${ar ? 'درهم' : 'AED'}</small> ${aed(p.aed)}</b><a href="${orderLink(p)}" aria-label="${u.order}: ${p[lang]}" target="_blank" rel="noopener">${u.order}</a></div>`).join('') + `<p class="fee">${u.feeNote}</p>`;
  $('#contact').innerHTML = `<h2>${u.contactTitle}</h2><div class="grid"><div><h3>${u.phone}</h3><a class="num" href="${tel}">${shop.phoneShown}</a></div><div><h3>${u.office}</h3><p>${shop.address[lang]}</p><a href="${map}" target="_blank" rel="noopener">${u.map}</a></div><div><h3>${u.owner}</h3><p>${shop.owner}</p></div></div><button class="again" data-go="0">${u.again}</button><div id="app" hidden></div>`;
  $('#menuBody').innerHTML = `<div class="menu-main"><a href="#prices">${u.prices}</a><a href="#contact">${u.contact}</a></div><div class="menu-more">${extraTitles(lang).map(([h, x]) => `<a href="${h}">${x}</a>`).join('')}</div><ol>${chapters.map((c, i) => `<li><a href="#" data-go="${i}">${c[lang]}</a></li>`).join('')}</ol>`;
  app();
  $('#rail').innerHTML = chapters.map((c, i) => `<button data-go="${i}"><span>${c[lang]}</span></button>`).join(''); railAt = -1;
  renderExtra(lang, orderLink, (...a) => click(...a));
}
const orderLink = p => wa(ui[lang].orderText(p[lang], aed(p.aed)));
// The gold button is WhatsApp normally, and becomes "Order now" inside a service chapter
let ordering;
function setOrder(id) { if (id === ordering) return; ordering = id; const p = prices.find(x => x.id === id), b = $('#dock .wa'); b.textContent = ui[lang][p ? 'order' : 'whatsapp']; b.href = p ? orderLink(p) : wa(); p ? b.setAttribute('aria-label', `${ui[lang].order}: ${p[lang]}`) : b.removeAttribute('aria-label'); }

// ── installable app ──
let prompt = null, installed = false;
const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const inApp = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
function app() {
  const u = ui[lang], b = $('#app'); b.hidden = inApp() || !(prompt || ios || installed); if (b.hidden) return;
  b.innerHTML = `<h3>${u.appTitle}</h3><p>${u.offline}</p>` + (installed ? `<p class="how">${u.installed}</p>` : prompt ? `<button class="btn wa" id="install">${u.install}</button>` : `<p class="how">${u.iosHow}</p>`);
  if ($('#install')) $('#install').onclick = async () => { const p = prompt; prompt = null; p.prompt(); await p.userChoice; app(); };
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; app(); });
addEventListener('appinstalled', () => { installed = true; prompt = null; app(); });
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});

function labels() { const u = ui[lang]; $('#sound').textContent = sound ? u.soundOn : u.soundOff; $('#sound').setAttribute('aria-pressed', sound); $('#play').textContent = playing ? u.pause : u.play; $('#play').title = u.playNote; }
const span = () => $('#journey').offsetHeight - innerHeight;
const menu = o => { $('#menu').hidden = !o; root.classList.toggle('menu-open', o); $('#menuBtn').setAttribute('aria-expanded', o); $('#menuBtn').textContent = ui[lang][o ? 'close' : 'menu']; if (o) stop(); };
const stop = () => { if (playing) { playing = false; labels(); } };
const calm = () => root.classList.contains('calm');

// ── sound: made in the browser, off until switched on ──
let ac, lastClick = {};
const click = (id, heavy) => { const now = performance.now(); if (now - (lastClick[id] || -1e9) < 900) return; lastClick[id] = now; if (!sound || !ac) return;
  const n = ac.createBufferSource(), len = heavy ? .22 : .05, b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, heavy ? 5 : 9);
  const f = ac.createBiquadFilter(), g = ac.createGain(); f.type = heavy ? 'lowpass' : 'bandpass'; f.frequency.value = heavy ? 240 : 1700 + Math.random() * 900; g.gain.value = heavy ? 1 : .35; n.buffer = b; n.connect(f).connect(g).connect(ac.destination); n.start(); };

document.addEventListener('click', e => {
  const go = e.target.closest('[data-go]'), a = e.target.closest('a[href^="#"]');
  if (go) { e.preventDefault(); menu(false); const i = +go.dataset.go; if (calm()) document.querySelector(`[data-c="${chapters[i].id}"]`).scrollIntoView(); else { scrollTo(0, chapters[i].a * span() + (i ? innerHeight * .5 : 0)); snap = true; } return; }
  if (a) { e.preventDefault(); menu(false); const id = a.getAttribute('href'); id === '#top' ? scrollTo(0, 0) : $(id).scrollIntoView(); snap = true; return; }
  if (world && !calm() && !e.target.closest('a,button,section,#menu')) world.tap(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2);
});
$('#menuBtn').onclick = () => menu($('#menu').hidden);
$('#lang').onclick = () => { lang = lang === 'ar' ? 'en' : 'ar'; store.set('lang', lang); render(); menu(false); };
$('#sound').onclick = () => { sound = !sound; if (sound) { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } labels(); click('on' + Math.random()); };
$('#play').onclick = () => { playing = !playing; if (playing) { if (scrollY >= span() - 4) { scrollTo(0, 0); snap = true; } auto = scrollY; } labels(); };
addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); if (!/INPUT|TEXTAREA/.test(e.target.tagName) && /Arrow|Page|Home|End|^ $/.test(e.key) && e.target.id !== 'play') stop(); });
for (const ev of ['wheel', 'touchmove']) addEventListener(ev, stop, { passive: true });
let pm = 0; addEventListener('pointermove', e => { const n = performance.now(); if (world && n - pm > 45) { pm = n; world.env.puff(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); } }, { passive: true });

let snap = true, auto = 0, pos = 0, prev = 0, gl, slow = 0, dpr = Math.min(devicePixelRatio || 1, 1.75), vw = 0, vh = 0;
function size(force) { const c = $('#stage'), w = c.clientWidth, h = c.clientHeight; if (!w || (!force && w === vw && h === vh)) return; vw = w; vh = h; gl.setPixelRatio(dpr); gl.setSize(w, h, false); world.resize(w, h); }
function goCalm() { root.classList.add('calm'); stop(); $('#journey').style.height = ''; beats.forEach(b => { if (b.n) b.n.textContent = aed(+b.n.dataset.n); }); root.classList.remove('light'); document.body.style.color = ''; }

function tick(now) {
  if (calm()) return; requestAnimationFrame(tick); const dt = Math.min((now - prev) / 1000 || .016, .06), real = (now - prev) / 1000; prev = now; const sp = span();
  if (playing) { auto += sp / JOURNEY_SECONDS * Math.min(real, .5); scrollTo(0, auto); if (auto >= sp) stop(); }
  $('#play').style.display = scrollY > sp + innerHeight * .5 ? 'none' : '';
  const past = scrollY > sp + innerHeight * .95; $('header').classList.toggle('solid', scrollY > sp + innerHeight * .9); $('#rail').style.visibility = scrollY > sp + innerHeight * .2 ? 'hidden' : '';
  if (past) return setOrder(''); const goal = clamp(scrollY / sp); pos = snap ? goal : pos + (goal - pos) * (1 - Math.exp(-dt * 4.5));
  let i = chapters.findIndex(c => pos < c.b); if (i < 0) i = chapters.length - 1; const c = chapters[i], t = clamp((pos - c.a) / (c.b - c.a));
  setOrder(scrollY > sp + 4 ? '' : c.id);
  if (railAt !== i) { railAt = i; [...$('#rail').children].forEach((b, k) => k === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')); }
  const bg = world.frame(i, t, now / 1000, dt, snap); snap = false; if (t > .5) world.ensure(i + 1);
  const st = bg.getStyle(), light = bg.r * .3 + bg.g * .59 + bg.b * .11 > .2; root.style.setProperty('--bg', st); root.classList.toggle('light', light); document.body.style.color = light ? '#0f2c23' : '#f7efdc';
  $('#thread').style.transform = `scaleX(${pos})`; $('#hint').style.opacity = pos < .003 ? 1 : 0;
  for (const b of beats) {
    const k = b.c !== i ? 0 : S(b.a, b.a + .055, t) * (1 - S(b.b - .035, b.b, t)); if (k === b.k && !b.sig) continue; b.k = k; b.el.style.visibility = k > .004 ? 'visible' : 'hidden'; b.el.style.setProperty('--k', k.toFixed(3));
    if (b.n) b.n.textContent = aed(Math.round(+b.n.dataset.n * S(b.a, b.a + .08, t) / 10) * 10); if (b.sig) b.sig.style.setProperty('--s', b.c === i ? S(.65, .85, t) : 0);
  }
  if (document.hasFocus() && real > .034 && real < .5) { if (++slow > 50 && dpr > .8) { dpr = Math.max(.8, dpr * .8); slow = 0; size(true); } } else slow = Math.max(0, slow - 1);
}

render();
const startCalm = () => { goCalm(); };
if (calmWanted.matches) startCalm();
else {
  try { gl = new WebGLRenderer({ canvas: $('#stage'), antialias: true, powerPreference: 'high-performance' }); gl.autoClear = false; } catch { startCalm(); }
  if (gl) {
    // letters are painted onto 3D objects, so the fonts must be ready first
    Promise.race([Promise.all(["40px 'Aref Ruqaa'", "40px 'Special Elite'", "700 40px 'Readex Pro'"].map(f => document.fonts.load(f, 'Aش'))), new Promise(r => setTimeout(r, 4000))]).catch(() => {}).then(() => {
      world = createWorld(gl); world.env.click = click; world.env.side = lang === 'ar' ? -1 : 1; repaint(); $('#journey').style.height = `${total * 100}vh`; size(true); addEventListener('resize', () => size()); requestAnimationFrame(tick);
    });
    calmWanted.addEventListener?.('change', () => location.reload());
  }
}
