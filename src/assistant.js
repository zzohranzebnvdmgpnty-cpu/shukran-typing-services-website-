// Shukran AI chat. Uses Ollama through server.mjs; if that is not reachable it gives built-in answers and says so.
import { shop, prices } from './content.js';
const T = {
  en: { open: 'Quick help', title: 'Quick help', nudge: 'Need any help from Shukran?', no: 'No, thanks', on: 'AI assistant. It can make mistakes, so confirm with the shop.', off: 'Instant ready-made answers. For anything else, message us on WhatsApp.', hi: 'Hello! Need any help from Shukran? Choose a question or type your own.', ask: 'Type your question', send: 'Send', close: 'Close', think: 'Typing…', chips: ['How much is a power of attorney?', 'I am starting a company', 'How do I order?', 'Where is your office?'], order: 'Order now', wa: 'Ask on WhatsApp', cut: 'The answer was cut off. Please ask again or message us on WhatsApp.', priv: 'Please do not share passport, ID or card numbers here.' },
  ar: { open: 'مساعدة سريعة', title: 'مساعدة سريعة', nudge: 'هل تحتاج إلى مساعدة من شكراً؟', no: 'لا، شكراً', on: 'مساعد ذكاء اصطناعي وقد يخطئ، فتأكد من المكتب.', off: 'إجابات جاهزة وفورية. ولأي سؤال آخر راسلنا عبر واتساب.', hi: 'مرحباً! هل تحتاج إلى مساعدة من شكراً؟ اختر سؤالاً أو اكتب سؤالك.', ask: 'اكتب سؤالك', send: 'إرسال', close: 'إغلاق', think: 'يكتب…', chips: ['كم سعر الوكالة؟', 'أريد تأسيس شركة', 'كيف أطلب؟', 'أين المكتب؟'], order: 'اطلب الآن', wa: 'اسأل عبر واتساب', cut: 'انقطعت الإجابة. اسأل مرة أخرى أو راسلنا عبر واتساب.', priv: 'من فضلك لا ترسل أرقام الجواز أو الهوية أو البطاقة هنا.' },
};
const KEYS = { poa: /power of attorney|\bpoa\b|sign for me|on my behalf|وكال|توكيل|يوقع/i, moa: /\bmoa\b|memorandum|company|partner|business|عقد|تأسيس|شرك/i, mofa: /mofa|attest|foreign affairs|certificate|تصديق|الخارجية|شهادة/i, gold: /golden|residen|visa|ذهبية|إقامة|اقامة|تأشيرة/i, typing: /\btyp(e|ed|ing)\b|letter|\bform\b|application|طباعة|رسالة|نموذج/i };
const find = q => prices.filter(p => KEYS[p.id].test(q)), n = x => x.toLocaleString('en-US');
function ready(q, l) {
  const ar = l === 'ar', ps = find(q), ph = `\u2066${shop.phoneShown}\u2069`;
  if (/where|address|office|location|أين|اين|عنوان|موقع|المكتب/i.test(q)) return ar ? `المكتب في ${shop.address.ar}. راسلنا على ${ph} لنرسل لك الموقع بالضبط.` : `Our office is in ${shop.address.en}. Message ${ph} and we will send you the exact spot.`;
  if (/how.*order|كيف.*طلب/i.test(q)) return ar ? 'اضغط على «اطلب الآن» بجانب الخدمة. يفتح واتساب والرسالة مكتوبة، ثم اضغط على إرسال.' : 'Press Order now next to a service. WhatsApp opens with the message written, and you press send.';
  if (/document|bring|paper|مستند|أوراق|احضر|أحضر/i.test(q)) return ar ? `يعتمد ذلك على حالتك. راسلنا على ${ph} وسنعطيك القائمة.` : `That depends on your case. Message ${ph} and we will give you the list.`;
  if (ps.length) return ps.map(p => ar ? `${p.ar}: ${n(p.aed)} درهم.` : `${p.en}: AED ${n(p.aed)}.`).join(' ') + (ar ? ' تواصل معنا لتأكيد السعر النهائي شاملاً الرسوم.' : ' Contact us to confirm the final price including fees.');
  if (/price|cost|how much|سعر|أسعار|كم/i.test(q)) return prices.map(p => ar ? `${p.ar}: ${n(p.aed)} درهم` : `${p.en}: AED ${n(p.aed)}`).join('\n');
  return ar ? `لست متأكداً من ذلك. اتصل بنا أو راسلنا على ${ph} وسنساعدك.` : `I am not sure about that one. Call or message ${ph} and we will help you.`;
}
const $ = s => document.querySelector(s), base = (shop.aiUrl || '').replace(/\/$/, ''), log = [];
let lang = 'en', live = false, busy = false, orderLink, stopAuto = () => {}, back;
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const down = () => { const b = $('#aiLog'); b.scrollTop = b.scrollHeight; };
function bubble(m) {
  const d = el('div', 'msg ' + m.role); const p = el('p', '', m.content); p.dir = 'auto'; d.append(p); $('#aiLog').append(d);
  if (m.role === 'assistant' && m.q !== undefined) actions(d, m); return { d, p };
}
function actions(d, m) {
  const box = el('div', 'go'), ps = find(m.q).slice(0, 2), link = (href, text) => { const a = el('a', '', text); a.href = href; a.target = '_blank'; a.rel = 'noopener'; box.append(a); };
  ps.forEach(p => link(orderLink(p), `${T[lang].order}: ${p[lang]}`)); if (!ps.length) link(`https://wa.me/${shop.phoneIntl}?text=${encodeURIComponent(m.q)}`, T[lang].wa); d.append(box);
}
const status = () => { $('#aiState').textContent = T[lang][live ? 'on' : 'off']; };
async function health() { try { if (!shop.aiOn) throw 0; if (!base && !location.protocol.startsWith('http')) throw 0; const r = await fetch(base + '/api/health', { signal: AbortSignal.timeout(4000) }); live = r.ok && (await r.json()).ai === true; } catch { live = false; } status(); }
async function ask(q) {
  q = q.trim(); if (!q || busy) return; busy = true; $('#aiChips').hidden = true; log.push({ role: 'user', content: q }); bubble(log.at(-1));
  const m = { role: 'assistant', content: '', q }, b = bubble({ role: 'assistant', content: T[lang].think }); b.d.classList.add('wait'); down();
  if (live) try {
    const r = await fetch(base + '/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: log.slice(-8).map(({ role, content }) => ({ role, content })) }) });
    if (!r.ok) throw new Error(r.status); const rd = r.body.getReader(), dec = new TextDecoder();
    for (;;) { const { done, value } = await rd.read(); if (done) break; m.content += dec.decode(value, { stream: true }); b.d.classList.remove('wait'); b.p.textContent = m.content; down(); }
  } catch { if (m.content) m.content += '\n\n' + T[lang].cut; else { live = false; status(); } }
  if (!m.content.trim()) m.content = ready(q, /[\u0600-\u06ff]/.test(q) ? 'ar' : lang === 'ar' && !/[a-z]/i.test(q) ? 'ar' : 'en');
  b.d.classList.remove('wait'); b.p.textContent = m.content; log.push(m); actions(b.d, m); busy = false; down();
}
// A small greeting that appears once per visit; it never covers the page
let nudged = false; try { nudged = !!sessionStorage.getItem('nudged'); } catch {}
const hush = () => { nudged = true; $('#nudge').hidden = true; try { sessionStorage.setItem('nudged', '1'); } catch {} };
setTimeout(() => { if (!nudged && $('#ai').hidden && $('#menu').hidden) $('#nudge').hidden = false; }, 6000);
export function toggleAI(o) { const p = $('#ai'); if (o) hush(); if (o === !p.hidden) return; p.hidden = !o; $('#aiBtn').setAttribute('aria-expanded', o); if (o) { back = document.activeElement; stopAuto(); health(); $('#aiIn').focus(); down(); } else back?.focus?.(); }
export function renderAI(l, link, stop) {
  lang = l; orderLink = link; stopAuto = stop; const t = T[l]; $('#aiBtn').textContent = t.open; $('#aiBtn').onclick = () => toggleAI($('#ai').hidden);
  $('#nudge').innerHTML = `<p>${t.nudge}</p><button id="nYes">${t.open}</button><button id="nNo">${t.no}</button>`; $('#nYes').onclick = () => toggleAI(true); $('#nNo').onclick = hush;
  $('#ai').setAttribute('aria-label', t.title);
  $('#ai').innerHTML = `<div class="aihead"><div><h2>${t.title}</h2><p id="aiState"></p></div><button id="aiX">${t.close}</button></div><div id="aiLog" role="log" tabindex="0"></div><div id="aiChips">${t.chips.map(c => `<button>${c}</button>`).join('')}</div><form id="aiForm"><input id="aiIn" maxlength="500" autocomplete="off" dir="auto" placeholder="${t.ask}" aria-label="${t.ask}"><button>${t.send}</button></form><p class="priv">${t.priv}</p>`;
  bubble({ role: 'assistant', content: t.hi }); log.forEach(bubble); $('#aiChips').hidden = log.length > 0; status();
  $('#aiX').onclick = () => toggleAI(false); $('#aiForm').onsubmit = e => { e.preventDefault(); if (busy) return; const i = $('#aiIn'); ask(i.value); i.value = ''; };
  document.querySelectorAll('#aiChips button').forEach(b => b.onclick = () => ask(b.textContent));
}
