// The 14 scenes. Each scene: colours [start,end], build(group), update(t 0..1, time).
import * as T from 'three';
import { S, L, clamp, rng } from './util.js';
import { shop } from './content.js';
import * as paper from './paper.js';

const GREEN = '#0f3a2e', CREAM = '#f7efdc', GOLD = '#d9a441';
const lam = (color, o = {}) => new T.MeshLambertMaterial({ color, ...o });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); return o; };
const D = new T.Object3D();
const put = (im, i, x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => { D.position.set(x, y, z); D.scale.set(sx, sy, sz); D.rotation.set(rx, ry, rz); D.updateMatrix(); im.setMatrixAt(i, D.matrix); };
const inst = (g, m, n) => { const i = new T.InstancedMesh(g, m, n); i.frustumCulled = false; return i; };
const cv = (w, h, f) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
const glowTex = cv(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const discTex = cv(128, 128, c => { c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); });
const glow = (color, s, o = 1, map = glowTex) => { const p = new T.Sprite(new T.SpriteMaterial({ map, color, transparent: true, opacity: o, depthWrite: false, fog: false })); p.scale.setScalar(s); p.userData.o = o; return p; };
const glyph = (ch, color, font = 'Special Elite', bg) => cv(128, 128, c => { if (bg) { c.fillStyle = bg; c.fillRect(0, 0, 128, 128); } c.fillStyle = color; c.font = `84px '${font}'`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch, 64, 68); });
const dots = (n, color, size, f, o = 1) => { const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(f(i), i * 3); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); const p = new T.Points(g, new T.PointsMaterial({ color, size, map: glowTex, transparent: true, opacity: o, depthWrite: false })); p.frustumCulled = false; return p; };
const path = pts => new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)));
const birdGeo = () => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 0, -.5, 0, 0, .4, -.75, .28, .1, 0, 0, -.5, .75, .28, .1, 0, 0, .4, 0, 0, .4, -.09, .1, .75, .09, .1, .75], 3)); g.computeVertexNormals(); return g; };
const arch = (w, h, d = .5, b = .55) => {
  const half = (s, W, H) => { const k = H - W * .95; s.moveTo(-W, 0); s.lineTo(-W, k); s.quadraticCurveTo(-W * .95, H - W * .25, 0, H); s.quadraticCurveTo(W * .95, H - W * .25, W, k); s.lineTo(W, 0); s.closePath(); return s; };
  const s = new T.Shape(); s.moveTo(-w - b, 0); s.lineTo(-w - b, h + b); s.lineTo(w + b, h + b); s.lineTo(w + b, 0); s.closePath(); s.holes.push(half(new T.Path(), w, h));
  return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 10 });
};
const v = new T.Vector3();

function city(g, { wall, dome, lit, seed }) {
  const r = rng(seed), n = 230, im = inst(new T.BoxGeometry(1, 1, 1).translate(0, .5, 0), lam('#fff'), n), win = [], col = new T.Color();
  for (let i = 0; i < n; i++) {
    const side = r() < .5 ? -1 : 1, x = side * (5 + r() * r() * 36), z = 8 - r() * 105, h = 1.5 + r() * 5 + (Math.abs(x) > 11 ? r() * 12 : 0), w = 2 + r() * 2.6, d = 2 + r() * 2.6;
    put(im, i, x, 0, z, w, h, d); im.setColorAt(i, col.set(wall[i % wall.length]));
    for (let k = 0; k < 13; k++) { const u = r(), y = .5 + Math.floor(r() * h * 1.6) / 1.6; if (y > h - .3) continue; r() < .5 ? win.push([x + (Math.round(u * 5) / 5 - .5) * w * .8, y, z + d / 2 + .04]) : win.push([x - side * (w / 2 + .04), y, z + (Math.round(u * 5) / 5 - .5) * d * .8]); }
  }
  g.add(im);
  for (let i = 0; i < 7; i++) { // mosques along the creek
    const s = i % 2 ? 1 : -1, x = s * (6.5 + r() * 2), z = -6 - i * 13, m = lam(wall[0]), dm = lam(dome);
    g.add(mesh(new T.BoxGeometry(4, 2.6, 4), m, x, 1.3, z), mesh(new T.SphereGeometry(1.6, 24, 14, 0, 7, 0, 1.75), dm, x, 3, z), mesh(new T.ConeGeometry(.07, .9, 6), lam(GOLD), x, 4.9, z));
    for (const e of [-1, 1]) g.add(mesh(new T.CylinderGeometry(.22, .3, 7.4, 10), m, x + e * 2.1, 3.7, z + 2), mesh(new T.CylinderGeometry(.42, .3, .3, 10), m, x + e * 2.1, 5.8, z + 2), mesh(new T.ConeGeometry(.28, 1.1, 10), dm, x + e * 2.1, 7.9, z + 2));
  }
  const w = dots(win.length, '#ffd27a', .5, i => win[i], lit); g.add(w); return w;
}
const flat = (g, color, y = 0) => { const m = mesh(new T.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), lam(color), 0, y, -60); g.add(m); return m; };
const services = {}; // props that live next to the paper (pen, stamp, card, pages)

export function createWorld(gl) {
  const scene = new T.Scene(), over = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, .1, 400), ocam = new T.PerspectiveCamera(45, 1, .1, 50);
  scene.fog = new T.Fog('#07130f', 1, 60);
  const hemi = new T.HemisphereLight('#fff', '#8b7a5a', 1.6), sun = new T.DirectionalLight('#fff', 2.2); sun.position.set(-6, 10, 7); scene.add(hemi, sun);
  const ol = new T.DirectionalLight('#fff', 2.1); ol.position.set(-2, 3, 5); over.add(new T.HemisphereLight('#fff', '#b9ac90', 1.9), ol);
  const env = { side: 1, port: false, aspect: 1, click() {}, fx: {} };

  // ── the paper ──
  const holder = new T.Group(); over.add(holder);
  const geo = new T.PlaneGeometry(1, 1.414, 14, 20), rest = geo.attributes.position.array.slice();
  const sheet = new T.Mesh(geo, new T.MeshLambertMaterial({ map: paper.texture, side: T.DoubleSide })); holder.add(sheet);
  const shadow = new T.Mesh(new T.PlaneGeometry(1.5, 1.95), new T.MeshBasicMaterial({ map: glowTex, color: '#000', transparent: true, opacity: .4, depthWrite: false })); shadow.position.set(.05, -.09, -.16); holder.add(shadow);
  const bend = (k, time) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = rest[i * 3], y = rest[i * 3 + 1]; p.array[i * 3 + 2] = Math.sin(x * 2.4 + y * 2 + time * 1.7) * .13 * k + x * x * .35 * k + Math.sin(y * 5 - time * 2.3) * .04 * k; } p.needsUpdate = true; geo.computeVertexNormals(); shadow.material.opacity = .4 * clamp(1 - k * 2.2); };

  { // pen, stamp, extra pages, gold card
    const pen = new T.Group(); pen.add(mesh(new T.ConeGeometry(.035, .16, 12).rotateX(Math.PI), lam(GOLD), 0, .08), mesh(new T.CylinderGeometry(.05, .036, .85, 16), lam(GREEN), 0, .58), mesh(new T.CylinderGeometry(.053, .053, .05, 16), lam(GOLD), 0, .74), mesh(new T.SphereGeometry(.05, 14, 8), lam(GREEN), 0, 1)); pen.rotation.set(.75, 0, -.55); holder.add(pen); services.pen = pen;
    const st = new T.Group(), wood = lam('#6b3a20'); st.add(mesh(new T.CylinderGeometry(.2, .2, .1, 32), lam('#9c2f25'), 0, .05), mesh(new T.CylinderGeometry(.22, .22, .12, 32), lam(GOLD), 0, .16), mesh(new T.CylinderGeometry(.07, .15, .36, 20), wood, 0, .4), mesh(new T.SphereGeometry(.14, 20, 14), wood, 0, .66)); st.rotation.x = Math.PI / 2; holder.add(st); services.stamp = st;
    const pg = new T.Group(); for (let i = 0; i < 7; i++) pg.add(mesh(new T.PlaneGeometry(1, 1.414), new T.MeshLambertMaterial({ color: i % 2 ? '#efe6cf' : '#fbf5e6', side: T.DoubleSide }))); holder.add(pg); services.pages = pg;
    const spine = mesh(new T.BoxGeometry(.09, 1, .2), lam(GOLD), -.5, 0, -.07); holder.add(spine); services.spine = spine;
    const envT = cv(512, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fff3cf'); g.addColorStop(.45, '#b98a3a'); g.addColorStop(.55, '#3a2508'); g.addColorStop(1, '#7a5216'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; for (let i = 0; i < 6; i++) c.fillRect(i * 90 + 10, 20, 26, 95); }); envT.mapping = T.EquirectangularReflectionMapping;
    const pm = new T.PMREMGenerator(gl), envMap = pm.fromEquirectangular(envT).texture;
    const face = cv(1024, 646, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#e7bd62'); g.addColorStop(1, '#c98f2e'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(90,55,5,.35)'; c.lineWidth = 3; for (let i = 0; i < 22; i++) { c.beginPath(); c.arc(w, h, 120 + i * 40, 0, 7); c.stroke(); } c.fillStyle = '#3a2508'; c.font = "104px 'Aref Ruqaa'"; c.fillText('Golden Visa', 70, 190); c.direction = 'rtl'; c.textAlign = 'right'; c.font = "92px 'Aref Ruqaa'"; c.fillText('الإقامة الذهبية', w - 70, 340); c.direction = 'ltr'; c.textAlign = 'left'; c.fillStyle = '#fff1c9'; c.fillRect(74, 430, 130, 98); c.fillStyle = '#3a2508'; c.font = "42px 'Special Elite'"; c.fillText('SHUKRAN', 74, 590); });
    const m = map => new T.MeshStandardMaterial({ map, color: map ? '#fff' : '#d9a441', metalness: .85, roughness: .28, envMap, envMapIntensity: 1.5 });
    const card = new T.Mesh(new T.BoxGeometry(1.5, .946, .03), [m(), m(), m(), m(), m(face), m(face)]); holder.parent.add(card); services.card = card;
  }
  // gold dust following the pointer
  const dust = Array.from({ length: 46 }, () => ({ l: 0, x: 0, y: 0, vx: 0, vy: 0 })), dg = inst(new T.PlaneGeometry(.035, .035), new T.MeshBasicMaterial({ color: GOLD, side: T.DoubleSide }), 46); over.add(dg); let di = 0;
  env.puff = (nx, ny, n = 1, f = .3) => { const h = 5 * Math.tan(Math.PI / 8); for (let i = 0; i < n; i++) Object.assign(dust[di++ % 46], { l: 1, x: nx * h * env.aspect, y: ny * h, vx: (Math.random() - .5) * f, vy: (Math.random() - .3) * f }); };

  const defs = [
    { c: ['#07130f', '#07130f'], fog: 26, build(g) {
        this.key = new T.Group(); this.key.add(mesh(new T.CylinderGeometry(1, 1.08, .34, 48), lam('#0b1a15')), mesh(new T.TorusGeometry(1, .07, 12, 60).rotateX(Math.PI / 2), lam(GOLD), 0, .17));
        const f = mesh(new T.CircleGeometry(.92, 40).rotateX(-Math.PI / 2), lam('#fff', { map: glyph('ش', '#17322a', 'Aref Ruqaa', CREAM) }), 0, .18); this.key.add(f);
        this.dust = dots(260, GOLD, .09, () => [(Math.random() - .5) * 14, Math.random() * 7 - 1, (Math.random() - .5) * 14], .8); this.gl = glow(GOLD, 6, .28); this.gl.position.set(0, -.3, -1.5);
        g.add(this.gl, this.key, mesh(new T.CylinderGeometry(.3, .3, 3, 20), lam('#1a2b25'), 0, -1.7), this.dust);
      }, update(t, time) {
        const press = S(.12, .15, t) * (1 - S(.16, .2, t)); this.key.position.y = -press * .45 + Math.sin(time) * .02; if (press > .8) env.click('k0');
        this.dust.rotation.y = time * .03; this.gl.material.opacity = .22 + press * .6;
        const a = .5 + t * 1.6; cam.position.set((env.port ? 0 : -1.3 * env.side) + Math.sin(a) * .8, 3 + t * 3, 4.6 + t * 4); cam.lookAt(env.port ? 0 : -1.5 * env.side, env.port ? -.9 : 0, 0);
        paper.paint('blank', S(.28, .68, t)); return { s: 1.12 * S(.17, .27, t), ry: L(1.4, 0, S(.17, .3, t)) * -env.side, curl: .25 };
      } },
    { c: ['#07130f', '#0d2a20'], fog: 34, build(g) {
        const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM', 'شكرا']; this.keys = []; const body = lam('#0b1f18'), rim = lam(GOLD), cyl = new T.CylinderGeometry(.62, .68, .22, 28), tor = new T.TorusGeometry(.62, .05, 8, 32).rotateX(Math.PI / 2), disc = new T.CircleGeometry(.58, 28).rotateX(-Math.PI / 2), stem = new T.CylinderGeometry(.12, .12, 2, 8);
        rows.forEach((r, j) => [...r].forEach((ch, i) => { const k = new T.Group(), x = (i - (r.length - 1) / 2) * 1.62, z = 6 - 0 + (j - 1) * 1.75, y = 1.6 - j * .45; const f = mesh(disc, lam('#fff', { map: glyph(ch, '#17322a', j === 3 ? 'Aref Ruqaa' : 'Special Elite', CREAM) }), 0, .12); k.add(mesh(cyl, body), mesh(tor, rim, 0, .11), f, mesh(stem, body, 0, -1.1)); k.position.set(x, y, z); k.userData = { y, v: 0, d: 0, at: .06 + ((i * 7 + j * 3) % 11) / 11 * .45 }; g.add(k); this.keys.push(k); }));
        g.add(mesh(new T.BoxGeometry(19, 1.2, 9), lam('#123d30'), 0, -.7, 6), mesh(new T.BoxGeometry(17, 3.4, 4), lam('#123d30'), 0, 0, -1));
        this.arms = inst(new T.BoxGeometry(.09, 4.6, .16).translate(0, 2.3, 0), lam('#c9c2ae'), 31); this.heads = inst(new T.BoxGeometry(.3, .42, .26).translate(0, 4.6, 0), lam(GOLD), 31); g.add(this.arms, this.heads);
        this.roll = mesh(new T.CylinderGeometry(.95, .95, 15, 40).rotateZ(Math.PI / 2), lam('#1b1b1b'), 0, 5.4, -5); g.add(this.roll);
        for (const s of [-1, 1]) g.add(mesh(new T.CylinderGeometry(1.15, 1.15, .7, 32).rotateZ(Math.PI / 2), rim, s * 7.9, 5.4, -5), mesh(new T.CylinderGeometry(1.5, 1.5, .4, 40), body, s * 5, 2.4, -1), mesh(new T.TorusGeometry(1.2, .13, 10, 40).rotateX(Math.PI / 2), rim, s * 5, 2.65, -1));
        this.big = mesh(new T.PlaneGeometry(9, 9), lam('#fbf5e6', { map: cv(512, 512, c => { c.fillStyle = '#fbf5e6'; c.fillRect(0, 0, 512, 512); c.fillStyle = '#17322a'; c.font = "40px 'Special Elite'"; ['Shukran shukran', 'every letter in', 'its right place', 'one more page', 'and one more tea'].forEach((s, i) => c.fillText(s, 50, 90 + i * 84)); }) }), 0, 9.4, -5.6); g.add(this.big);
        this.cp = path([[-7, 3.4, 11], [-3.5, 2.9, 8.4], [2, 3.1, 7.4], [5, 4, 6.5], [3, 5.6, 6.5], [0, 7, 7], [0, 8.6, 5]]); this.lp = path([[-1, 1, 4], [0, 1, 3], [1, 1.4, 1], [0, 2.4, -1], [0, 3.6, -2], [0, 5, -4], [0, 7.6, -5]]);
      }, update(t, time, dt) {
        for (const k of this.keys) { const u = k.userData, auto = S(u.at - .02, u.at, t) * (1 - S(u.at + .01, u.at + .05, t)); if (auto > .85) env.click('k' + u.at); u.v += (-u.d * 160 - u.v * 14) * dt; u.d += u.v * dt; k.position.y = u.y - Math.max(auto * .36, clamp(u.d, 0, .42)); }
        for (let i = 0; i < 31; i++) { const a = (i - 15) / 15, at = .46 + ((i * 11) % 31) / 31 * .48, s = S(at - .035, at, t) * (1 - S(at + .005, at + .05, t)); if (s > .93) env.click('a' + i); const x = a * 4.2 * (1 - s * .85), rx = L(1.15 - .2 * (1 - a * a), -.42, s), z = 2.2 - a * a * 1.6; put(this.arms, i, x, 1.7, z - 1.5, 1, 1, 1, rx, 0, -a * .5 * (1 - s)); put(this.heads, i, x, 1.7, z - 1.5, 1, 1, 1, rx, 0, -a * .5 * (1 - s)); }
        this.arms.instanceMatrix.needsUpdate = this.heads.instanceMatrix.needsUpdate = true; this.roll.rotation.x = Math.floor(t * 24) * .3; this.big.position.y = 7.4 + t * 2.6;
        this.cp.getPoint(t, cam.position); this.lp.getPoint(t, v); if (env.port) cam.position.z += 2.5; cam.lookAt(v);
        paper.paint('letter'); const h = S(.02, .12, t) * (1 - S(.86, .97, t)); return { s: L(1.05, .42, h), x: env.port ? .55 : 1.75, y: L(.4, 1.25, h), ax: 1, rz: Math.sin(time * .7) * .12, ry: .4 * h, curl: .8 };
      } },
    { c: ['#0d2a20', '#123d3a'], fog: 46, build(g) {
        this.geo = new T.PlaneGeometry(90, 90, 70, 70).rotateX(-Math.PI / 2); g.add(new T.Mesh(this.geo, new T.MeshPhongMaterial({ color: '#14504d', specular: '#e8bd62', shininess: 46, flatShading: true })));
        const b = new T.BufferGeometry(), P = { a: [-1.15, .6, 0], q: [1.15, .6, 0], b: [-.55, 0, 0], c: [.55, 0, 0], l: [0, .46, .46], r: [0, .46, -.46], t: [0, 1.08, 0], m: [-.6, .36, 0], n: [.6, .36, 0] };
        b.setAttribute('position', new T.Float32BufferAttribute(['abl', 'bcl', 'cql', 'arb', 'brc', 'crq', 'mnt'].flatMap(s => [...s].flatMap(k => P[k])), 3)); b.computeVertexNormals(); this.boat = mesh(b, lam('#fbf5e6', { side: T.DoubleSide, flatShading: true })); g.add(this.boat);
        this.moon = glow('#fff3d0', 6, 1, discTex); this.halo = glow('#f1d692', 30, .4); this.moon.position.set(6, 12, -44); this.halo.position.copy(this.moon.position); g.add(this.halo, this.moon);
        this.stars = dots(320, '#fff3d0', .32, () => { const a = Math.random() * 7; return [Math.cos(a) * 36, 4 + Math.random() * 26, Math.sin(a) * 36]; }); this.stars.material.fog = false; g.add(this.stars);
        this.fish = [...'SHUKRANشكراAEIOU'].map((ch, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: glyph(ch, '#e8bd62', /[A-Z]/.test(ch) ? 'Special Elite' : 'Aref Ruqaa'), transparent: true })); g.add(s); s.userData = { x: ((i * 37) % 16) - 8, z: -2 - (i * 5) % 11, p: i * .37 }; return s; });
      }, wave: (x, z, t) => Math.sin(x * .35 + t) * .45 + Math.sin(z * .5 - t * 1.2) * .38 + Math.sin((x + z) * .9 + t * 1.8) * .13,
      update(t, time, dt, e) {
        const p = this.geo.attributes.position, off = t * 26; for (let i = 0; i < p.count; i++) p.array[i * 3 + 1] = this.wave(p.array[i * 3], p.array[i * 3 + 2] - off, time); p.needsUpdate = true;
        const on = S(.26, .36, t) * (1 - S(.88, .97, t)), bx = env.port ? 0 : 1.7 * env.side, bz = env.port ? -.5 : 0, y = this.wave(bx, bz - off, time); this.boat.position.set(bx, y - .1, bz); this.boat.scale.setScalar(on * (env.port ? 1.25 : 1.5) + .001); this.boat.rotation.set(Math.sin(time * 1.1) * .1, .5 + Math.sin(time * .5) * .25, Math.sin(time * .9) * .14);
        this.fish.forEach(f => { const u = f.userData, c = (time * .28 + u.p) % 1, h = Math.sin(c * Math.PI * 1.0) * 3.4 - .9, k = S(.46, .54, t) * (1 - S(.86, .94, t)); f.position.set(u.x + c * 2.4, h * k - 1.5 * (1 - k), u.z); f.material.rotation = c * 5; f.scale.setScalar(1.05); });
        const a = L(-.35, .3, t); cam.position.set(Math.sin(a) * 9, L(4.6, 2.5, S(.1, .6, t)), Math.cos(a) * 9); cam.lookAt(0, env.port ? -.3 : 1.3, -3); this.moon.material.opacity = e; this.halo.material.opacity = .4 * e; this.stars.material.opacity = e;
        paper.paint('letter'); const h = S(.22, .32, t) * (1 - S(.9, .99, t)); return { s: L(.95, 0, h), ry: h * 5, rx: -h * 1.2, curl: 1 };
      } },
    { c: ['#123d3a', '#e2a468', '#f3dfb8'], fog: 85, build(g) {
        flat(g, '#e5c894', -.02); this.water = mesh(new T.PlaneGeometry(7, 220).rotateX(-Math.PI / 2), lam('#2f8076'), 0, .02, -60); g.add(this.water); city(g, { wall: ['#f3e3c3', '#e7cfa3', '#fff4dc', '#d9b987'], dome: '#1f7a6c', lit: 0, seed: 4 });
        this.sun = glow('#fff0c0', 12, 1, discTex); this.halo = glow('#ffd58a', 62, .75); g.add(this.halo, this.sun);
        this.cl = Array.from({ length: 16 }, (_, i) => { const s = glow('#fff6e4', 1, .55); s.position.set(((i * 17) % 50) - 25, 11 + (i * 5) % 9, -i * 7); s.scale.set(15, 4.5, 1); g.add(s); return s; });
        this.b = inst(birdGeo(), lam('#17322a', { side: T.DoubleSide }), 22); g.add(this.b);
        this.dh = Array.from({ length: 5 }, (_, i) => { const d = new T.Group(); d.add(mesh(new T.ConeGeometry(.5, 2.6, 4).rotateZ(Math.PI / 2).scale(1, .5, 1), lam('#6b3a20'), 0, .2), mesh(new T.CylinderGeometry(.04, .04, 2.4, 6), lam('#6b3a20'), 0, 1.3)); const s = new T.BufferGeometry(); s.setAttribute('position', new T.Float32BufferAttribute([.1, .6, 0, .1, 2.6, 0, 1.4, .7, 0], 3)); s.computeVertexNormals(); d.add(new T.Mesh(s, lam('#fbf5e6', { side: T.DoubleSide }))); d.position.set((i % 2 ? 1 : -1) * 1.6, 0, -8 - i * 13); g.add(d); return d; });
      }, update(t, time, dt, e) {
        const up = S(0, .55, t); this.sun.position.set(-5, L(-6, 27, up), -112); this.halo.position.copy(this.sun.position); this.sun.material.opacity = e; this.halo.material.opacity = .75 * e; this.cl.forEach((c, i) => { c.position.x += dt * .5; if (c.position.x > 32) c.position.x = -32; c.material.opacity = .5 * e * up; });
        for (let i = 0; i < 22; i++) { const a = time * .22 + i * .33, f = Math.sin(time * 7 + i); put(this.b, i, Math.sin(a) * 9 + (i % 5), 11 + Math.sin(i * 3 + time) * 1.6, -22 - t * 40 + Math.cos(a) * 8, .8, .8 * f, .8, 0, a + 1.57); } this.b.instanceMatrix.needsUpdate = true; this.dh.forEach((d, i) => { d.position.y = Math.sin(time + i) * .07; d.rotation.y = 1.57 + Math.sin(time * .3 + i) * .2; });
        cam.position.set(Math.sin(t * 7) * 1.6, L(2.2, 11, S(.05, .95, t)), 16 - t * 56); cam.lookAt(Math.sin(t * 7 + .6) * 2, L(5, 6, t), -34 - t * 56);
        paper.paint('letter'); return { s: .8, y: .55 + Math.sin(time * .8) * .08, rx: -.85, ry: Math.sin(t * 14) * .45, rz: Math.sin(t * 9) * .35, curl: 1.3 };
      } },
    { c: ['#f3dfb8', '#ead9b4'], fog: 42, build(g) {
        flat(g, '#c9b27f'); const tx = cv(256, 362, (c, w, h) => { c.fillStyle = '#fbf5e6'; c.fillRect(0, 0, w, h); c.fillStyle = '#17322a'; c.fillRect(24, 26, 130, 14); c.globalAlpha = .3; for (let i = 0; i < 14; i++) c.fillRect(24, 66 + i * 19, 130 + (i * 53) % 78, 5); c.globalAlpha = 1; c.strokeStyle = '#9c2f25'; c.lineWidth = 5; c.beginPath(); c.arc(190, 312, 28, 0, 7); c.stroke(); });
        const m = lam('#fff', { map: tx }), edge = lam('#d8c79c'); this.w = Array.from({ length: 46 }, (_, i) => { const mid = i % 3 === 2, h = 6 + (i * 7) % 5, o = mesh(new T.BoxGeometry(h * .707, h, .1).translate(0, h / 2, 0), [edge, edge, edge, edge, m, m]), z = 2 - i * 1.55, x = mid ? ((i * 13) % 5 - 2) * .9 : (i % 2 ? 1 : -1) * (3.2 + (i * 11) % 4); o.position.set(x, 0, z); o.userData = { x, z, mid, ry: mid ? ((i * 5) % 7 - 3) * .12 : -Math.sign(x) * (.5 + (i % 4) * .16) }; g.add(o); return o; });
      }, update(t, time) {
        const cz = 12 - t * 58; this.w.forEach((o, i) => { const u = o.userData, d = cz - u.z, near = 1 - S(4, 13, d), late = S(.5 + i * .004, .62 + i * .004, t); const fall = Math.max(u.mid ? near : 0, late); o.rotation.set(-fall * 1.555, u.ry * (1 - fall * .8), 0, 'YXZ'); o.position.y = .03 + i * .004 + (u.mid ? 0 : Math.sin(time + i) * .05 * (1 - fall)); o.position.x = L(u.x + Math.sin(time * .4 + i) * .12, u.x * .45, late); });
        cam.position.set(Math.sin(t * 16) * 1.1 * (1 - S(.5, .7, t)), L(2.1, 6.4, S(.5, .85, t)), cz); cam.lookAt(Math.sin(t * 16 + .8) * 1.6 * (1 - S(.5, .7, t)), L(3.4, 1.4, S(.5, .85, t)), cz - 11);
        paper.paint('form'); return { s: .72, y: .6, rx: -.3, rz: Math.sin(time) * .16, ry: Math.sin(t * 22) * .5, curl: .9 };
      } },
    { c: ['#ead9b4', '#1a4a3a', '#0f3a2e'], quick: 1, fog: 34, build(g) {
        this.r = Array.from({ length: 12 }, (_, i) => { const m = mesh(new T.TorusGeometry(2.4 + i * .95, .035 + (i % 3) * .03, 8, 110), lam(i % 3 ? GOLD : '#f7efdc'), 0, 0, -9 - i * .6); g.add(m); return m; });
        this.rib = Array.from({ length: 5 }, (_, i) => { const c = path(Array.from({ length: 12 }, (_, k) => [k * 3 - 16, Math.sin(k * 1.3 + i) * 2.6 + i - 2, -6 - i * 2 + Math.cos(k + i) * 2])), m = mesh(new T.TubeGeometry(c, 200, .06, 6), lam(i % 2 ? '#2c7a62' : '#3f63b8')); g.add(m); return m; });
      }, update(t, time) {
        this.r.forEach((m, i) => m.rotation.set(Math.sin(time * .13 + i * .22) * .8 + t, Math.cos(time * .11 + i * .2) * .9, 0)); this.rib.forEach((m, i) => { const k = S(.05 + i * .06, .75 + i * .04, t); m.geometry.setDrawRange(0, Math.floor(200 * k) * 36); }); cam.position.set(Math.sin(t * 2) * 1.5, 0, 6 - t * 4); cam.lookAt(0, 0, -8);
        const k = S(.38, .84, t), [x, y] = paper.penTip(k), p = services.pen, o = S(.26, .38, t) * (1 - S(.86, .96, t)); p.visible = o > .01; p.position.set(x, y * 1.414, .03 + (1 - o) * 1.2); p.scale.setScalar(o + .001);
        paper.paint('sign', k); return { s: 1.24, ry: L(-.7, -.12, S(0, .3, t)) * env.side, rx: -.12, curl: .1 };
      } },
    { c: ['#0f3a2e', '#6b3420', '#17424a'], fog: 32, build(g) {
        this.sets = [...'AKSRنشكر'].map((ch, i) => { const p = dots(56, '#fff', .8, () => [0, 0, 0]); p.material = new T.PointsMaterial({ map: glyph(ch, i % 3 ? '#f7efdc' : GOLD, i < 4 ? 'Special Elite' : 'Aref Ruqaa'), size: .95, transparent: true, alphaTest: .25 }); const r = rng(i + 3); p.userData = Array.from({ length: 56 }, (_, k) => { const n = k * 8 + i; return [r() * 7, 3 + r() * 9, (r() - .5) * 15, ((n % 28) - 13.5) * 1.15, (Math.floor(n / 28) - 7.5) * 1.25]; }); g.add(p); return p; });
      }, update(t, time) {
        const k = S(.35, .72, t); for (const p of this.sets) { const a = p.geometry.attributes.position; p.userData.forEach((u, i) => { const an = u[0] + time * .25 + t * 5; a.setXYZ(i, L(Math.cos(an) * u[1], u[3], k), L(Math.sin(an * 1.1) * u[1], u[4], k), L(u[2], -7, k)); }); a.needsUpdate = true; } cam.position.set(0, 0, 9 - t * 2); cam.lookAt(0, 0, -6);
        paper.paint('type', S(.34, .74, t)); return { s: 1.24, rz: (1 - k) * Math.sin(time * 1.3) * .14, ry: -.1 * env.side, curl: L(.9, .06, k) };
      } },
    { c: ['#17424a', '#102f38'], fog: 40, build(g) {
        this.n = 14 * 34; this.p = inst(new T.BoxGeometry(1.9, .16, 1.4), lam('#fff'), this.n); const c = new T.Color(); for (let i = 0; i < this.n; i++) this.p.setColorAt(i, c.set(i % 9 ? (i % 2 ? '#f7efdc' : '#ddd0ac') : GOLD)); g.add(this.p); flat(g, '#0d2a32');
        this.roof = mesh(new T.CylinderGeometry(9.6, 9.6, .5, 60, 1, true), lam(GOLD, { side: T.DoubleSide }), 0, 6.3, -9); g.add(this.roof);
      }, update(t, time) {
        for (let i = 0; i < this.n; i++) { const c = i % 14, l = Math.floor(i / 14), a = c / 14 * Math.PI * 2, k = S(.04 + l * .016, .2 + l * .016, t); put(this.p, i, Math.cos(a) * L(16, 9, k), .1 + l * .175 + (1 - k) * (9 + c % 5), Math.sin(a) * L(16, 9, k) - 9, 1, 1, 1, (1 - k) * 2, -a + Math.sin(i * 7) * .12 + (1 - k) * 4, (1 - k) * 3); } this.p.instanceMatrix.needsUpdate = true; const rk = S(.7, .84, t); this.roof.position.y = L(20, 6.3, rk); this.roof.scale.setScalar(L(1.6, 1, rk));
        const a = t * 1.1 - .5; cam.position.set(Math.sin(a) * 5, L(1.4, 4.6, t), -9 + Math.cos(a) * 14); cam.lookAt(0, 3.2, -9);
        const pg = services.pages; pg.visible = true; pg.children.forEach((m, i) => { const k = S(.3 + i * .045, .42 + i * .045, t), s = i % 2 ? 1 : -1; m.position.set(s * (1 - k) * 4 + (1 - S(.72, .8, t)) * Math.sin(i * 9) * .05, (1 - k) * 2 - .015 * i, -.02 - i * .022); m.rotation.set(0, (1 - k) * 2, (1 - k) * s * 2 + (1 - S(.72, .8, t)) * Math.sin(i * 5) * .08); }); const sp = S(.72, .82, t); services.spine.visible = sp > 0; services.spine.scale.y = sp * 1.43 + .001; if (sp > .95) env.click('spine');
        paper.paint('moa'); return { s: 1.2, ry: L(.1, .5, S(.6, .9, t)) * env.side, rx: -.1, curl: 0 };
      } },
    { c: ['#102f38', '#5b1f1f', '#3a2a0a'], fog: 44, build(g) {
        this.r = Array.from({ length: 16 }, (_, i) => { const n = 26, im = inst(new T.BoxGeometry(.26, i % 2 ? .9 : .4, .2), lam(i % 2 ? '#c24a3a' : '#f0d9b0'), n); for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; put(im, k, Math.cos(a) * 5.4, Math.sin(a) * 5.4, 0, 1, 1, 1, 0, 0, a + (i % 2 ? 1.57 : 0)); } im.position.z = -i * 3.4; g.add(im); return im; }); this.hit = 0;
      }, update(t, time) {
        const at = .56, drop = S(.4, at, t), hit = clamp((t - at) / .07), sh = t > at ? Math.exp(-(t - at) * 60) : 0; this.r.forEach((m, i) => { m.rotation.z = time * .06 * (i % 2 ? 1 : -1) + t * 2; m.scale.setScalar(1 + Math.sin(clamp(hit * 2.2 - i * .09) * Math.PI) * .35); }); cam.position.set(Math.sin(time * 60) * sh * .3, Math.cos(time * 51) * sh * .3, 6 - t * 14); cam.lookAt(0, 0, -40);
        if (t > at && !paper.stamps.some(s => s.main)) { const s = [440, 700, -.22, 1]; s.main = 1; paper.stamps.push(s); env.click('stamp', 1); } if (t < at - .01 && paper.stamps.length) paper.stamps.length = 0;
        const s = services.stamp, away = S(at + .02, .72, t); s.visible = t > .3 && t < .74; s.position.set(440 / 640 - .5 + away * 1.6, (.5 - 700 / 905) * 1.414 + away * .8, L(2.4, .01, drop * drop) + away * 1.8); s.rotation.set(Math.PI / 2, 0, away * .8); s.scale.setScalar(.88 * S(.3, .38, t) + .001);
        paper.paint('stamp'); return { s: 1.24, x: .95 + Math.sin(time * 70) * sh * .04, rx: L(-.5, -.12, drop) - sh * .2, ry: -.16 * env.side, curl: .1 };
      } },
    { c: ['#3a2a0a', '#7d5512', '#c98f2e'], fog: 44, build(g) {
        this.n = 420; this.f = inst(new T.PlaneGeometry(.2, .12), lam('#ffd97a', { side: T.DoubleSide, emissive: '#7a4d08' }), this.n); g.add(this.f); this.bars = inst(new T.BoxGeometry(1, 1, 1).translate(0, .5, 0), lam('#e3ae48'), 90); const r = rng(2); for (let i = 0; i < 90; i++) put(this.bars, i, (r() - .5) * 44, -6, -12 - r() * 26, 1.6, 1 + r() * 11, 1.6); g.add(this.bars);
        this.rays = Array.from({ length: 14 }, (_, i) => { const m = new T.Mesh(new T.PlaneGeometry(.9, 30).translate(0, 15, 0), new T.MeshBasicMaterial({ color: '#ffe3a0', transparent: true, opacity: .1, depthWrite: false, fog: false, side: T.DoubleSide })); m.position.set(0, 0, -13); m.rotation.z = i / 14 * Math.PI * 2; g.add(m); return m; });
      }, update(t, time, dt, e) {
        for (let i = 0; i < this.n; i++) { const y = 9 - ((i * .731 + time * (.5 + i % 5 * .12)) % 18); put(this.f, i, Math.sin(i * 12.9) * 12 + Math.sin(time + i) * .4, y, Math.cos(i * 7.7) * 10 - 6, 1, 1, 1, time * 2 + i, time + i, 0); } this.f.instanceMatrix.needsUpdate = true; this.rays.forEach((m, i) => { m.rotation.z = i / 14 * Math.PI * 2 + time * .05 + t; m.material.opacity = .12 * e; m.position.x = env.port ? 0 : 3.4 * env.side; m.position.y = env.port ? 2 : 0; }); this.bars.scale.y = L(.1, 1.15, S(.1, .8, t)); this.bars.position.y = -.2; cam.position.set(Math.sin(t * 2.4 - 1.2) * 3, 1, 8 - t * 3); cam.lookAt(0, 1, -10);
        const k = S(.1, .24, t) * (1 - S(.9, .98, t)), c = services.card; c.visible = k > .01; c.scale.setScalar(k * (env.port ? 1.02 : 1.55) + .001); c.position.set(env.port ? 0 : .98 * env.side, (env.port ? .55 : 0) + Math.sin(time) * .04, -5); c.rotation.set(Math.sin(time * .8) * .12 - .05, L(-5.4, .2, S(.1, .6, t)) + Math.sin(time * .6) * .28 + S(.62, .9, t) * Math.PI * 2, .06);
        paper.paint('stamp'); return { s: 1.1 * (1 - k), ry: k * 3, curl: .4 };
      } },
    { c: ['#c98f2e', '#eec384', '#f0c987'], fog: 60, build(g) {
        this.h = (x, z) => Math.sin(x * .13 + z * .06) * 1.7 + Math.sin(z * .17 + x * .05) * 1.3 + Math.sin((x - z) * .31) * .28; const pg = new T.PlaneGeometry(130, 190, 100, 140).rotateX(-Math.PI / 2).translate(0, 0, -66), p = pg.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, this.h(p.getX(i), p.getZ(i))); pg.computeVertexNormals(); g.add(new T.Mesh(pg, lam('#dda250')));
        const wx = z => Math.sin(z * .08) * 6; this.wx = wx; const c = path(Array.from({ length: 46 }, (_, i) => { const z = 14 - i * 2.6; return [wx(z), this.h(wx(z), z) + .5 + Math.sin(i) * .15, z]; })); this.th = mesh(new T.TubeGeometry(c, 500, .085, 8), new T.MeshBasicMaterial({ color: '#fff3c4' })); g.add(this.th); this.tip = glow('#fff3c4', 3, .9); g.add(this.tip); this.c = c;
        [-14, -39, -64].forEach((z, i) => { const a = mesh(arch(2.7, 6.4, 1.1, .9), lam(['#0f3a2e', '#17524a', '#1f7a6c'][i]), wx(z), this.h(wx(z), z) - .7, z); a.rotation.y = Math.cos(z * .08) * .45; g.add(a); const s = new T.Sprite(new T.SpriteMaterial({ map: glyph(String(i + 1), '#0f3a2e', 'Aref Ruqaa'), transparent: true })); s.position.set(wx(z), this.h(wx(z), z) + 7.6, z + .8); s.scale.setScalar(2); g.add(s); });
        this.s = dots(400, '#fff0c8', .16, () => [(Math.random() - .5) * 50, Math.random() * 9, -Math.random() * 100 + 12], .7); g.add(this.s);
        this.sun = glow('#fff4d0', 11, 1, discTex); g.add(this.sun);
      }, update(t, time, dt, e) {
        const z = 15 - t * 86, x = this.wx(z), k = clamp(.16 + t * .88); this.th.geometry.setDrawRange(0, Math.floor(500 * k) * 48); this.c.getPointAt(k, this.tip.position); this.tip.material.opacity = .9 * e; this.s.position.x = Math.sin(time * .2) * 4; cam.position.set(x, this.h(x, z) + 3, z); const z2 = z - 13, x2 = this.wx(z2); cam.lookAt(x2, this.h(x2, z2) + (env.port ? 1.6 : 2.8), z2); this.sun.position.set(cam.position.x - 14, cam.position.y + 17 - t * 5, cam.position.z - 75); this.sun.material.opacity = e;
        paper.paint(t < .5 ? 'form' : 'thanks'); return { s: .56, y: .95, x: 1.35, ax: 1, rx: -.4, rz: Math.sin(time * .9) * .2, ry: Math.sin(t * 20) * .5 + S(.47, .53, t) * Math.PI * 2, curl: 1.1 };
      } },
    { c: ['#f0c987', '#5a2f4a', '#2a1a38'], fog: 40, build(g) {
        const ag = arch(3.1, 6.6, .9, 2.4); this.gl = []; for (let i = 0; i < 13; i++) g.add(mesh(ag, lam(i % 2 ? '#b5623c' : '#8e4a3a'), 0, 0, -i * 5)); flat(g, '#6d4038'); const oc = new T.OctahedronGeometry(.32), top = new T.ConeGeometry(.22, .24, 6), cols = ['#ffb547', '#ff8552', '#7fd0b5', '#ffd77f'];
        for (let i = 0; i < 38; i++) { const o = new T.Group(), col = cols[i % 4], m = new T.MeshBasicMaterial({ color: '#3a2a2a' }), s = glow(col, 3.4, 0); o.add(mesh(oc, m, 0, -1.2), mesh(top, lam(GOLD), 0, -.86), mesh(new T.CylinderGeometry(.012, .012, 1, 4), lam(GOLD), 0, -.4), s); s.position.y = -1.2; o.position.set((i % 3 - 1) * 1.7, 5.9 - (i % 3 === 1 ? 0 : 1) - (i % 4) * .2, 1 - i * 1.6); o.userData = { m, s, col: new T.Color(col), z: o.position.z }; g.add(o); this.gl.push(o); }
      }, update(t, time, dt, e) {
        const cz = 9 - t * 50; this.gl.forEach((o, i) => { const u = o.userData, k = 1 - S(13, 19, cz - u.z); u.m.color.set('#3a2a2a').lerp(u.col, k); u.s.material.opacity = k * .75 * e * (1 - S(24, 32, cz - u.z)); o.rotation.z = Math.sin(time * 1.1 + i) * .1; }); cam.position.set(Math.sin(t * 9) * .7, 2.3, cz); cam.lookAt(0, env.port ? 2.4 : 3.2, cz - 10);
        paper.paint('thanks'); return { s: .62, y: .5 + Math.sin(t * 24) * .22, x: env.port ? 0 : 1.05 + Math.sin(t * 15) * .3, rz: Math.sin(t * 15) * .4, ry: Math.sin(t * 11) * .7, curl: 1 };
      } },
    { c: ['#2a1a38', '#0a1626', '#0a1626'], fog: 90, build(g) {
        flat(g, '#0b1a28', -.02); g.add(mesh(new T.PlaneGeometry(7, 220).rotateX(-Math.PI / 2), lam('#123a4c'), 0, .02, -60)); this.w = city(g, { wall: ['#1c2f45', '#22384f', '#182a3d'], dome: '#2a6a66', lit: 1, seed: 11 });
        this.stars = dots(420, '#fff3d0', .7, () => [(Math.random() - .5) * 190, 16 + Math.random() * 60, -110 - Math.random() * 20]); this.stars.material.fog = false; g.add(this.stars); this.m = glow('#fff3d0', 9, 1, discTex); this.m2 = glow('#0a1626', 8.4, 1, discTex); g.add(this.m, this.m2);
        this.boats = dots(12, '#ffb547', 1.6, i => [Math.sin(i * 5) * 2, .5, -i * 8]); g.add(this.boats);
      }, update(t, time, dt, e, bg) {
        const n = this.w.geometry.attributes.position.count; this.w.geometry.setDrawRange(0, Math.floor(n * S(.02, .45, t))); this.stars.material.opacity = e; cam.position.set(Math.sin(t * 5) * 3, L(10, 15, t), -40 + t * 34); cam.lookAt(Math.sin(t * 4) * 5, L(4.5, 9, S(.5, 1, t)), -80 + t * 30); this.m.position.set(-14, 36, -118); this.m2.position.set(-11.4, 37.2, -117); this.m.material.opacity = this.m2.material.opacity = e; this.m2.material.color.copy(bg);
        paper.paint('thanks'); const k = S(.56, .64, t); return { s: L(.72, .95, k), y: .6, rz: Math.sin(time * .7) * .15 * (1 - k), ry: Math.sin(t * 13) * .5 * (1 - k), curl: L(1, .3, k) };
      } },
    { c: ['#0a1626', '#d99a72', '#f7e6c4'], fog: 90, build(g) {
        this.N = 1000; this.im = inst(birdGeo(), lam('#fff', { side: T.DoubleSide, flatShading: true }), this.N); this.r = Array.from({ length: this.N }, (_, i) => { const r = rng(i + 1); return [r(), r(), r(), r()]; }); g.add(this.im); this.sun = glow('#fff6dc', 26, .9); g.add(this.sun); this.col = [new T.Color('#fbf5e6'), new T.Color('#0f3a2e'), new T.Color(GOLD)];
      }, layout() {
        const port = env.port, rows = port ? shop.phoneShown.split(' ') : [shop.phoneShown], w = port ? 460 : 1200, h = rows.length * 200, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.font = "700 210px 'Readex Pro'"; x.textAlign = 'center'; x.textBaseline = 'middle'; rows.forEach((r, i) => x.fillText(r, w / 2, 104 + i * 200, w - 10)); const d = x.getImageData(0, 0, w, h).data, pts = []; for (let st = 16; st > 3; st -= .5) { pts.length = 0; for (let yy = 0; yy < h; yy += st) for (let xx = 0; xx < w; xx += st) if (d[(Math.floor(yy) * w + Math.floor(xx)) * 4 + 3] > 120) pts.push([xx - w / 2, h / 2 - yy]); if (pts.length > this.N * .72) { this.st = st; break; } }
        const H = 2 * 24 * Math.tan(T.MathUtils.degToRad(25)), sc = Math.min(H * env.aspect * .88 / w, H * (port ? .5 : .5) / h); this.sc = sc; this.pts = pts; const r = rng(5); for (let i = pts.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pts[i], pts[j]] = [pts[j], pts[i]]; } this.oy = H * (port ? .14 : .1);
      }, update(t, time, dt, e) {
        if (!this.pts) this.layout(); const P = this.pts, b = S(.18, .3, t), sz = this.sc * this.st * 1.02; const col = new T.Color();
        for (let i = 0; i < this.N; i++) { const r = this.r[i], has = i < P.length, a = r[0] * 6.28 + time * (.25 + r[1] * .2) + t * 5, R = 4 + r[2] * 11, ox = Math.cos(a) * R * b, oy = Math.sin(a * 1.3) * R * .55 * b + this.oy, oz = -24 + Math.sin(a) * R * .8 * b, k = has ? S(.34 + r[3] * .12, .5 + r[3] * .12, t) : 0, out = has ? 0 : S(.4, .62, t); const f = Math.sin(time * (8 + r[1] * 5) + i), s = L(.45, sz, k) * S(.16 + r[0] * .05, .23 + r[0] * .05, t);
          put(this.im, i, L(ox, has ? P[i][0] * this.sc : 0, k) + (r[0] - .5) * out * 60, L(oy, (has ? P[i][1] * this.sc : 0) + this.oy, k) + out * 26 * r[1], L(oz, -24, k), s, L(s * f, s * (1 + f * .3), k), s, L(0, 1.25, k), L(a + 1.57, 0, k), 0); this.im.setColorAt(i, col.copy(this.col[0]).lerp(this.col[i % 9 ? 1 : 2], S(.3, .55, t))); }
        this.im.instanceMatrix.needsUpdate = this.im.instanceColor.needsUpdate = true; this.sun.position.set(0, L(-18, 2, S(.1, .7, t)), -60); this.sun.scale.setScalar(L(20, 70, S(.1, .7, t))); this.sun.material.opacity = .8 * e; cam.position.set(0, 0, 0); cam.rotation.set(0, 0, 0); if (S(.16, .2, t) > .5) env.click('birds');
        paper.paint('thanks'); const h = S(.12, .22, t); return { s: 1.05 * (1 - h), ry: h * 6, rx: h * 2, x: L(.95, 0, h), curl: .3 + h };
      } },
  ];
  const groups = defs.map(d => { const g = new T.Group(); g.visible = false; d.cols = d.c.map(c => new T.Color(c)); scene.add(g); return g; });
  const built = new Set(), ensure = i => { if (defs[i] && !built.has(i)) { built.add(i); defs[i].build(groups[i]); } };
  const cur = { x: 0, y: .4, s: 0, rx: 0, ry: 0, rz: 0, curl: .5 }, bg = new T.Color(), ray = new T.Raycaster(); let act = 0;

  return {
    env, defs, ensure,
    resize(w, h) { env.aspect = w / h; env.port = w / h < .95; for (const c of [cam, ocam]) { c.aspect = w / h; c.updateProjectionMatrix(); } cam.fov = 50; cam.updateProjectionMatrix(); defs[13].pts = null; },
    frame(i, t, time, dt, snap) {
      ensure(i); act = i; groups.forEach((g, k) => g.visible = k === i); for (const k in services) services[k].visible = false; const d = defs[i], c = d.cols;
      d.quick ? (t < .07 ? bg.copy(c[0]).lerp(c[1], S(0, .07, t)) : bg.copy(c[1]).lerp(c[2], t)) : c.length === 3 ? (t < .5 ? bg.copy(c[0]).lerp(c[1], S(0, .5, t)) : bg.copy(c[1]).lerp(c[2], S(.5, 1, t))) : bg.copy(c[0]).lerp(c[1], t);
      const e = (i === 0 ? 1 : S(0, .09, t)) * (i === 13 ? 1 : 1 - S(.93, 1, t)); scene.fog.color.copy(bg); scene.fog.far = L(.4, d.fog, e); scene.fog.near = scene.fog.far * .22 * e;
      const p = d.update(t, time, dt, e, bg), tgt = { x: env.port ? (p.ax ? p.x * .42 : 0) : (p.x ?? .95), y: p.y ?? (env.port ? .52 : 0), s: p.s * (env.port ? 1.02 : 1.42), rx: p.rx || 0, ry: p.ry || 0, rz: p.rz || 0, curl: p.curl || 0 }; tgt.x *= env.side; if (!env.port && p.y === undefined) tgt.y = 0;
      const q = snap ? 1 : 1 - Math.exp(-dt * 7); for (const k in cur) cur[k] += (tgt[k] - cur[k]) * q;
      holder.position.set(cur.x, cur.y, -5); holder.rotation.set(cur.rx, cur.ry, cur.rz); holder.scale.setScalar(Math.max(cur.s, .001)); holder.visible = cur.s > .01; bend(cur.curl, time);
      dust.forEach((u, k) => { u.l = Math.max(0, u.l - dt * .9); u.vy -= dt * .5; u.x += u.vx * dt; u.y += u.vy * dt; put(dg, k, u.x, u.y, -5, u.l + .0001, u.l + .0001, 1, time * 3 + k, time * 2 + k, k); }); dg.instanceMatrix.needsUpdate = true;
      gl.setClearColor(bg); gl.clear(); gl.render(scene, cam); gl.clearDepth(); gl.render(over, ocam); return bg;
    },
    tap(nx, ny) {
      const m = new T.Vector2(nx, ny); env.puff(nx, ny, 16, 1.6);
      if (act === 1) { ray.setFromCamera(m, cam); const h = ray.intersectObjects(defs[1].keys, true)[0]; if (h) { let o = h.object; while (o.userData.v === undefined) o = o.parent; o.userData.v = 7; env.click('tap' + Math.random()); } }
      if (act === 8 && paper.stamps.length) { ray.setFromCamera(m, ocam); const h = ray.intersectObject(sheet)[0]; if (h) { if (paper.stamps.length > 7) paper.stamps.splice(1, 1); paper.stamps.push([h.uv.x * 640, (1 - h.uv.y) * 905, Math.random() - .5, .7]); env.click('tap' + Math.random(), 1); } }
    },
  };
}
