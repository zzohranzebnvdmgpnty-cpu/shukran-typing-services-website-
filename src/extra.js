// Extra sections after the journey: helper, order slip, typewriter toy, questions.
import { shop, prices } from './content.js';
import { drawStamp } from './paper.js';

const T = {
  en: {
    find: 'What do you need today?', findOpts: ['Someone has to sign for me', 'I need a form or letter typed', 'I am starting a company with partners', 'My document needs attesting', 'I want to apply for a Golden Visa', 'I am not sure'],
    unsure: 'No problem', unsureText: 'Send us a message, tell us what happened, and we will tell you which paper you need.', needs: 'You need', order: 'Order now', add: 'Add to my order', added: 'Added to your order', message: 'Send a message',
    slip: 'Make your order', slipIntro: 'Choose one service or several. Your slip writes itself.', name: 'Your name', note: 'Anything we should know?', slipHead: 'Order slip', empty: 'Nothing chosen yet', total: 'Total', forName: 'For', send: 'Send on WhatsApp', pick: 'Choose a service first', fee: 'Contact us to confirm the final price including fees.', sendNote: 'WhatsApp opens with your order written. You only press send.',
    toy: 'Now you try the typewriter', toyIntro: 'Write anything. Tap the paper to stamp it.', toyLabel: 'Your words', toyStart: 'Dear friend,\nthank you for the tea.', stamp: 'Stamp it', clear: 'Remove stamps', save: 'Save as picture', toyAlt: 'Your typed page',
    faq: 'Good questions', qs: [['How do I order?', 'Press Order now next to a service, or make an order slip above. WhatsApp opens with the message ready, and you press send.'], ['Which documents should I bring?', 'It depends on the service and on you. Send us a message first and we will give you the list, so you only come once.'], ['Is the price on this page the final price?', 'These are our prices for each service. Please contact us to confirm the final price including fees.'], ['Can I order more than one service?', 'Yes. Choose as many as you like on the order slip and send them together in one message.'], ['Where is the office?', shop.address.en + '. The map link is just below.']],
    wa: (l, t, n, m) => `Hello Shukran Typing Services, I would like to order:\n${l}\nTotal: AED ${t}${n ? `\nName: ${n}` : ''}${m ? `\nNote: ${m}` : ''}`, one: 'Hello Shukran Typing Services, I need some help choosing the right service.', cur: 'AED',
  },
  ar: {
    find: 'ماذا تحتاج اليوم؟', findOpts: ['أريد من يوقّع نيابة عني', 'أحتاج إلى طباعة نموذج أو رسالة', 'أؤسس شركة مع شركاء', 'مستندي يحتاج إلى تصديق', 'أريد التقديم على الإقامة الذهبية', 'لست متأكداً'],
    unsure: 'لا مشكلة', unsureText: 'أرسل لنا رسالة وأخبرنا بما تحتاجه، وسنخبرك بالورقة المناسبة.', needs: 'تحتاج إلى', order: 'اطلب الآن', add: 'أضف إلى طلبي', added: 'أضيفت إلى طلبك', message: 'أرسل رسالة',
    slip: 'جهّز طلبك', slipIntro: 'اختر خدمة واحدة أو أكثر، وستكتب القسيمة نفسها.', name: 'اسمك', note: 'هل هناك ما يجب أن نعرفه؟', slipHead: 'قسيمة الطلب', empty: 'لم تختر شيئاً بعد', total: 'المجموع', forName: 'باسم', send: 'أرسل عبر واتساب', pick: 'اختر خدمة أولاً', fee: 'تواصل معنا لتأكيد السعر النهائي شاملاً الرسوم.', sendNote: 'يفتح واتساب وطلبك مكتوب، وما عليك إلا الضغط على إرسال.',
    toy: 'والآن جرّب الآلة الكاتبة', toyIntro: 'اكتب ما تشاء، والمس الورقة لتختمها.', toyLabel: 'كلماتك', toyStart: 'صديقي العزيز،\nشكراً على الشاي.', stamp: 'اختمها', clear: 'أزل الأختام', save: 'احفظها كصورة', toyAlt: 'صفحتك المكتوبة',
    faq: 'أسئلة شائعة', qs: [['كيف أطلب؟', 'اضغط على «اطلب الآن» بجانب الخدمة، أو جهّز قسيمة الطلب أعلاه. يفتح واتساب والرسالة جاهزة، ثم اضغط على إرسال.'], ['ما المستندات التي أحضرها؟', 'يعتمد ذلك على الخدمة وعلى حالتك. راسلنا أولاً وسنعطيك القائمة حتى تأتي مرة واحدة فقط.'], ['هل السعر في هذه الصفحة نهائي؟', 'هذه أسعارنا لكل خدمة. تواصل معنا لتأكيد السعر النهائي شاملاً الرسوم.'], ['هل يمكنني طلب أكثر من خدمة؟', 'نعم، اختر ما تشاء في قسيمة الطلب وأرسلها كلها في رسالة واحدة.'], ['أين المكتب؟', shop.address.ar + '. رابط الخريطة في الأسفل.']],
    wa: (l, t, n, m) => `مرحباً شكراً لخدمات الطباعة، أود طلب:\n${l}\nالمجموع: ${t} درهم${n ? `\nالاسم: ${n}` : ''}${m ? `\nملاحظة: ${m}` : ''}`, one: 'مرحباً شكراً لخدمات الطباعة، أحتاج إلى مساعدة في اختيار الخدمة المناسبة.', cur: 'درهم',
  },
};
const st = { found: -1, picks: new Set(), name: '', note: '', words: null, stamps: [[610, 860, -.2, .95]] };
const $ = s => document.querySelector(s), esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const n = x => x.toLocaleString('en-US'), link = t => `https://wa.me/${shop.phoneIntl}?text=${encodeURIComponent(t)}`, ext = 'target="_blank" rel="noopener"';
export const extraTitles = l => [['#find', T[l].find], ['#slip', T[l].slip], ['#toy', T[l].toy], ['#faq', T[l].faq]];

export function renderExtra(lang, orderLink, click) {
  const t = T[lang];
  // 1. helper
  $('#find').innerHTML = `<h2>${t.find}</h2><div class="find"><div class="opts">${t.findOpts.map((o, i) => `<button data-f="${i}" aria-pressed="false">${o}</button>`).join('')}</div><div id="answer" aria-live="polite"></div></div>`;
  const answer = () => {
    document.querySelectorAll('#find [data-f]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.f === st.found)); const p = prices[st.found], box = $('#answer'); box.className = st.found < 0 ? '' : 'on'; if (st.found < 0) return (box.innerHTML = '');
    box.innerHTML = p ? `<p>${t.needs}</p><h3>${p[lang]}</h3><b>${t.cur} ${n(p.aed)}</b><div class="acts"><a class="btn wa" href="${orderLink(p)}" ${ext}>${t.order}</a><button class="btn call" id="addIt">${st.picks.has(p.id) ? t.added : t.add}</button></div>`
      : `<h3>${t.unsure}</h3><p>${t.unsureText}</p><div class="acts"><a class="btn wa" href="${link(t.one)}" ${ext}>${t.message}</a></div>`;
    if (p) $('#addIt').onclick = () => { st.picks.add(p.id); $('#addIt').textContent = t.added; slip(); click('add' + Math.random(), 1); };
  };
  document.querySelectorAll('#find [data-f]').forEach(b => b.onclick = () => { st.found = +b.dataset.f; answer(); click('f' + Math.random()); if (innerWidth < 760) $('#answer').scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });

  // 2. order slip
  $('#slip').innerHTML = `<div class="two"><div><h2>${t.slip}</h2><p class="lead">${t.slipIntro}</p><div class="picks">${prices.map(p => `<label><input type="checkbox" value="${p.id}"><span>${p[lang]}</span><b>${n(p.aed)}</b></label>`).join('')}</div><label class="field">${t.name}<input id="oName" autocomplete="name" maxlength="60" value="${esc(st.name)}"></label><label class="field">${t.note}<textarea id="oNote" rows="2" maxlength="300">${esc(st.note)}</textarea></label></div><div class="slipwrap"><div class="ticket"><h3>${t.slipHead}</h3><div id="lines" aria-live="polite"></div></div><a class="btn wa" id="oSend"></a><p class="fine">${t.sendNote}</p></div></div>`;
  const slip = () => {
    const ps = prices.filter(p => st.picks.has(p.id)), tot = n(ps.reduce((a, p) => a + p.aed, 0)); document.querySelectorAll('.picks input').forEach(i => i.checked = st.picks.has(i.value));
    $('#lines').innerHTML = (ps.length ? ps.map(p => `<div class="ln"><span>${p[lang]}</span><span>${n(p.aed)}</span></div>`).join('') : `<p class="none">${t.empty}</p>`) + (st.name ? `<p>${t.forName}: ${esc(st.name)}</p>` : '') + (st.note ? `<p>${esc(st.note)}</p>` : '') + `<div class="ln tot"><span>${t.total}</span><span>${t.cur} ${tot}</span></div><p class="fine">${t.fee}</p>` + (ps.length ? '<div class="mark" aria-hidden="true">شكراً</div>' : '');
    const a = $('#oSend'); a.textContent = ps.length ? t.send : t.pick; a.classList.toggle('off', !ps.length); if (ps.length) { a.href = link(t.wa(ps.map(p => `- ${p[lang]} (${n(p.aed)})`).join('\n'), tot, st.name.trim(), st.note.trim())); a.target = '_blank'; a.rel = 'noopener'; a.removeAttribute('aria-disabled'); } else { a.removeAttribute('href'); a.setAttribute('aria-disabled', 'true'); }
  };
  document.querySelectorAll('.picks input').forEach(i => i.onchange = () => { i.checked ? st.picks.add(i.value) : st.picks.delete(i.value); slip(); answer(); click('p' + Math.random(), i.checked); });
  $('#oName').oninput = e => { st.name = e.target.value; slip(); }; $('#oNote').oninput = e => { st.note = e.target.value; slip(); };

  // 3. typewriter toy
  const words = () => st.words ?? t.toyStart;
  $('#toy').innerHTML = `<div class="two"><div><h2>${t.toy}</h2><p class="lead">${t.toyIntro}</p><label class="field">${t.toyLabel}<textarea id="tText" rows="4" maxlength="180" dir="auto">${esc(words())}</textarea></label><div class="acts"><button class="btn wa" id="tStamp">${t.stamp}</button><button class="btn line" id="tClear">${t.clear}</button><button class="btn line" id="tSave">${t.save}</button></div></div><div class="machine"><canvas id="tPage" width="800" height="1000" role="img" aria-label="${t.toyAlt}"></canvas><div class="roller" aria-hidden="true"></div></div></div>`;
  const pg = $('#tPage'), c = pg.getContext('2d');
  const draw = () => {
    c.fillStyle = '#fbf5e6'; c.fillRect(0, 0, 800, 1000); const s = words(), ar = /[\u0600-\u06ff]/.test(s); c.fillStyle = '#17322a'; c.font = ar ? "58px 'Aref Ruqaa'" : "46px 'Special Elite'"; c.direction = ar ? 'rtl' : 'ltr'; c.textAlign = ar ? 'right' : 'left'; let y = 140; const x = ar ? 715 : 85, out = l => { if (y < 960) c.fillText(l, x, y); y += ar ? 92 : 72; };
    for (const para of s.split('\n')) { let l = ''; for (let w of para.split(' ')) { while (c.measureText(w).width > 630) { let k = w.length; while (c.measureText(w.slice(0, k)).width > 630) k--; if (l) { out(l); l = ''; } out(w.slice(0, k)); w = w.slice(k); } const q = l ? l + ' ' + w : w; if (c.measureText(q).width > 630) { out(l); l = w; } else l = q; } out(l); }
    st.stamps.forEach(q => drawStamp(...q, c));
  };
  const add = (x, y) => { if (st.stamps.length > 11) st.stamps.shift(); st.stamps.push([x, y, Math.random() * .8 - .4, .95]); draw(); click('s' + Math.random(), 1); };
  $('#tText').oninput = e => { st.words = e.target.value; draw(); click('t' + Math.random()); pg.style.setProperty('--nudge', (Math.random() * 8 - 4) + 'px'); };
  pg.onclick = e => { const r = pg.getBoundingClientRect(); add((e.clientX - r.left) / r.width * 800, (e.clientY - r.top) / r.height * 1000); };
  $('#tStamp').onclick = () => add(150 + Math.random() * 500, 560 + Math.random() * 300); $('#tClear').onclick = () => { st.stamps = []; draw(); };
  $('#tSave').onclick = () => pg.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'shukran-page.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); });

  // 4. questions
  $('#faq').innerHTML = `<h2>${t.faq}</h2><div class="qs">${t.qs.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`;
  answer(); slip(); draw(); document.fonts.ready.then(draw);
}
