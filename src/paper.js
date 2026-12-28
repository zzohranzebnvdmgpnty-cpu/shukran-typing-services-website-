// The travelling sheet of paper: everything written on it is drawn here.
import { CanvasTexture, SRGBColorSpace } from 'three';
import { S, rng } from './util.js';
const W = 640, H = 905, INK = '#17322a', GOLD = '#b67f1e', RED = '#9c2f25';
export const canvas = Object.assign(document.createElement('canvas'), { width: W, height: H });
const c = canvas.getContext('2d');
export const texture = new CanvasTexture(canvas);
texture.colorSpace = SRGBColorSpace; texture.anisotropy = 4;
export const stamps = [];

const base = () => {
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = '#fbf5e6'; c.fillRect(0, 0, W, H);
  c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.direction = 'ltr';
};
const lines = (y, n, seed = 1, gap = 38, a = .28) => {
  const r = rng(seed); c.fillStyle = INK; c.globalAlpha = a;
  for (let i = 0; i < n; i++) c.fillRect(70, y + i * gap, (i % 4 === 3 ? .5 : .88 + r() * .12) * 500, 7);
  c.globalAlpha = 1;
};
const title = (en, ar) => {
  c.fillStyle = INK; c.textAlign = 'center'; c.font = "46px 'Aref Ruqaa'"; c.fillText(en, W / 2, 112, 510);
  c.font = "38px 'Aref Ruqaa'"; c.direction = 'rtl'; c.fillText(ar, W / 2, 170); c.direction = 'ltr';
  c.fillStyle = GOLD; c.fillRect(70, 205, 500, 3);
};
// A flowing invented signature, as points
const SIG = Array.from({ length: 260 }, (_, i) => {
  const u = i / 259, loop = Math.sin(u * 34);
  return [130 + u * 350 + Math.cos(u * 34) * 26 * (1 - u * .5), 725 + loop * 46 * (1 - u * .75) * (.6 + .4 * Math.sin(u * 9)) - (u > .85 ? (u - .85) * 200 : 0)];
});
export const penTip = k => { const p = SIG[Math.min(259, Math.floor(k * 259))]; return [p[0] / W - .5, .5 - p[1] / H]; };

const TEXT = ['Dear Sir or Madam,', '', 'I would like to apply for', 'the position advertised.', 'My documents are attached', 'and every page is in order.', '', 'Please let me know if you', 'need anything else.', '', 'Shukran,'];
const JIT = (() => { const r = rng(9); return TEXT.map(t => [...t].map(() => [(r() - .5) * 300, (r() - .5) * 420, (r() - .5) * 5])); })();

export function drawStamp(x, y, rot, s = 1, ctx) {
  const c = ctx || canvas.getContext('2d');
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.globalAlpha = .86; c.strokeStyle = c.fillStyle = RED;
  c.lineWidth = 8; c.beginPath(); c.arc(0, 0, 112, 0, 7); c.stroke(); c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 96, 0, 7); c.stroke();
  c.textAlign = 'center'; c.font = "52px 'Aref Ruqaa'"; c.direction = 'rtl'; c.fillText('شكراً', 0, 4); c.direction = 'ltr';
  c.font = "25px 'Special Elite'"; c.fillText('SHUKRAN', 0, 48); c.restore(); c.globalAlpha = 1;
}
const modes = {
  blank(k) {
    const en = 'Shukran', ar = 'شكراً', a = S(0, .45, k), b = S(.55, 1, k);
    c.font = "92px 'Special Elite'"; c.textAlign = 'left'; const x = (W - c.measureText(en).width) / 2, s = en.slice(0, Math.round(a * en.length));
    c.fillText(s, x, 400);
    c.textAlign = 'right'; c.direction = 'rtl'; c.font = "104px 'Aref Ruqaa'"; const w = c.measureText(ar).width, s2 = ar.slice(0, Math.round(b * ar.length));
    c.fillText(s2, (W + w) / 2, 560); const w2 = c.measureText(s2).width; c.direction = 'ltr';
    c.fillStyle = GOLD;
    if (b <= 0) { c.font = "92px 'Special Elite'"; c.fillRect(x + c.measureText(s).width + 8, 330, 6, 84); } else if (b < 1) c.fillRect((W + w) / 2 - w2 - 14, 480, 6, 100);
  },
  letter() { modes.blank(1); },
  form() { title('Application', 'طلب'); lines(260, 7, 3); c.strokeStyle = INK; c.lineWidth = 3; for (let i = 0; i < 4; i++) { c.strokeRect(70, 560 + i * 66, 34, 34); c.globalAlpha = .28; c.fillRect(126, 574 + i * 66, 300 + i * 30, 7); c.globalAlpha = 1; } },
  sign(k) {
    title('Power of Attorney', 'وكالة'); lines(255, 10, 5); c.fillStyle = INK; c.globalAlpha = .5; c.fillRect(110, 790, 420, 3); c.globalAlpha = 1;
    c.strokeStyle = '#1c3f8f'; c.lineWidth = 6; c.lineCap = c.lineJoin = 'round'; c.beginPath();
    SIG.slice(0, Math.floor(k * 260)).forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.stroke();
  },
  type(k) {
    c.font = "34px 'Special Elite'"; c.textAlign = 'left';
    TEXT.forEach((t, l) => { let x = 74; [...t].forEach((ch, i) => {
      const j = JIT[l][i], q = 1 - S(l * .05, l * .05 + .45, k); c.save(); c.translate(x + j[0] * q, 150 + l * 58 + j[1] * q); c.rotate(j[2] * q); c.fillText(ch, 0, 0); c.restore(); x += c.measureText(ch).width; }); });
  },
  moa() { title('Memorandum of Association', 'عقد التأسيس'); c.textAlign = 'left'; [1, 2, 3, 4].forEach(n => { c.fillStyle = GOLD; c.font = "28px 'Special Elite'"; c.fillText('Article ' + n, 70, 130 + n * 150); lines(150 + n * 150, 3, n, 30); }); },
  stamp() { title('Certificate', 'شهادة'); lines(260, 8, 8); stamps.forEach(s => drawStamp(...s)); },
  thanks() { modes.blank(1); drawStamp(470, 750, -.2, .8); },
};
let last = '';
export function paint(mode, k = 1) {
  const key = mode + Math.round(k * 260) + (mode === 'stamp' ? stamps.length : '');
  if (key === last) return; last = key; base(); modes[mode](k); texture.needsUpdate = true;
}
export const repaint = () => { last = ''; };
