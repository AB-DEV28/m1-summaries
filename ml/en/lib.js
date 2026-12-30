'use strict';
/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283185 * r());
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const sum = a => a.reduce((s, v) => s + v, 0), mean = a => sum(a) / a.length;
const range = n => Array.from({ length: n }, (_, i) => i);
const fx = (v, d = 2) => Number.isFinite(v) ? (Math.abs(v) < .5 * 10 ** -d ? 0 : v).toFixed(d) : '∞';
const num = (v, d) => `<bdi dir="ltr">${typeof v === 'number' ? fx(v, d) : v}</bdi>`;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- theme colours, resolved for canvas and WebGL ---------- */
const T = {}, onTheme = new Set();
const probe = document.createElement('i'); probe.hidden = true; document.body.append(probe);
function readTheme() {
  for (const n of ['bg', 'panel', 'ink', 'mute', 'line', 'a', 'b', 'c', 'd', 'e', 'f']) {
    probe.style.color = `var(--${n})`; T[n] = getComputedStyle(probe).color;
  }
}
readTheme();
const rgb = c => c.match(/[\d.]+/g).slice(0, 3).map(Number);
const al = (c, a) => `rgba(${rgb(c).join()},${a})`;
const mix = (c1, c2, t) => { const a = rgb(c1), b = rgb(c2); return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join()})`; };
const CL = ['a', 'b', 'c', 'd', 'e', 'f'];
const themed = () => { readTheme(); onTheme.forEach(f => f()); };
new MutationObserver(themed).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', themed);

/* ---------- 2D plot on canvas ---------- */
class Plot {
  constructor(host, o) {
    this.o = { x: [0, 10], y: [0, 10], h: .62, min: 250, max: 430, xl: '', yl: '', axes: true, pad: [28, 14, 36, 42], ...o };
    this.cv = document.createElement('canvas'); this.cv.setAttribute('role', 'img');
    this.cv.setAttribute('aria-label', this.o.alt || 'Interactive chart');
    host.append(this.cv); this.host = host; this.g = this.cv.getContext('2d'); this.memo = {};
    this.ro = new ResizeObserver(() => this.render()); this.ro.observe(host);
    onTheme.add(() => this.render());
    this.paint = o.paint || (() => { });
  }
  X(v) { const { x, pad } = this.o; return pad[3] + (v - x[0]) / (x[1] - x[0]) * (this.w - pad[1] - pad[3]); }
  Y(v) { const { y, pad } = this.o; return this.h - pad[2] - (v - y[0]) / (y[1] - y[0]) * (this.h - pad[0] - pad[2]); }
  iX(p) { const { x, pad } = this.o; return x[0] + (p - pad[3]) / (this.w - pad[1] - pad[3]) * (x[1] - x[0]); }
  iY(p) { const { y, pad } = this.o; return y[0] + (this.h - pad[2] - p) / (this.h - pad[0] - pad[2]) * (y[1] - y[0]); }
  render() {
    const w = this.host.clientWidth; if (!w) return;
    const o = this.o, h = clamp(w * o.h, o.min, o.max), d = Math.min(devicePixelRatio || 1, 2), g = this.g;
    if (this.w !== w || this.h !== h || this.d !== d) { this.w = w; this.h = h; this.d = d; this.cv.width = w * d; this.cv.height = h * d; this.cv.style.height = h + 'px'; }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
    if (o.under) { this.clip(() => o.under(this)); }
    if (o.axes) this.grid();
    this.clip(() => this.paint(this)); if (o.over) o.over(this);
  }
  clip(f) { const g = this.g, { pad } = this.o; g.save(); g.beginPath(); g.rect(pad[3] - 1, pad[0] - 8, this.w - pad[1] - pad[3] + 8, this.h - pad[0] - pad[2] + 9); g.clip(); f(); g.restore(); }
  ticks([a, b], n) { const r = (b - a) / n, m = 10 ** Math.floor(Math.log10(r)), s = [1, 2, 5, 10].find(k => k * m >= r) * m, out = []; for (let v = Math.ceil(a / s - 1e-9) * s; v <= b + 1e-9; v += s) out.push(+v.toFixed(8)); return out; }
  grid() {
    const g = this.g, o = this.o; g.lineWidth = 1; g.strokeStyle = T.line; g.fillStyle = T.mute; g.font = '13px "IBM Plex Sans Arabic",sans-serif'; g.direction = 'ltr';
    const [x0, x1] = o.x, [y0, y1] = o.y, fmt = o.fmt || (v => Math.abs(v) >= 1000 ? v / 1000 + 'k' : v);
    g.textAlign = 'center'; g.textBaseline = 'top';
    if (!o.noX) for (const v of this.ticks(o.x, this.w < 420 ? 4 : 7)) { g.beginPath(); g.moveTo(this.X(v), this.Y(y0)); g.lineTo(this.X(v), this.Y(y1)); g.stroke(); g.fillText(fmt(v), this.X(v), this.Y(y0) + 5); }
    g.textAlign = 'right'; g.textBaseline = 'middle';
    if (!o.noY) for (const v of this.ticks(o.y, 5)) { g.beginPath(); g.moveTo(this.X(x0), this.Y(v)); g.lineTo(this.X(x1), this.Y(v)); g.stroke(); g.fillText(fmt(v), this.X(x0) - 6, this.Y(v)); }
    if (o.xl) this.text(o.xl, this.w - o.pad[1], this.h - 9, T.mute, 'right', 13);
    if (o.yl) this.text(o.yl, 4, 9, T.mute, 'left', 13);
  }
  text(s, px, py, c = T.ink, align = 'center', size = 14, bold) {
    const g = this.g; g.font = `${bold ? 600 : 400} ${size}px "IBM Plex Sans Arabic",sans-serif`; g.fillStyle = c; g.textAlign = align; g.textBaseline = 'middle';
    g.direction = /[\u0600-\u06ff]/.test(s) ? 'rtl' : 'ltr'; g.fillText(s, px, py);
  }
  /* a label on its own patch of background, in data units */
  tag(s, x, y, c = T.ink, dx = 0, dy = 0, size = 13) {
    const g = this.g; g.font = `600 ${size}px "IBM Plex Sans Arabic",sans-serif`; const w = g.measureText(s).width + 10;
    const px = clamp(this.X(x) + dx, this.o.pad[3] + w / 2, this.w - this.o.pad[1] - w / 2), py = clamp(this.Y(y) + dy, this.o.pad[0] + 4, this.h - this.o.pad[2] - 10);
    g.fillStyle = al(T.panel, .88); g.fillRect(px - w / 2, py - 10, w, 20); this.text(s, px, py, c, 'center', size, 1);
  }
  dot(x, y, c, r = 5, kind = 'o', ring = T.panel) {
    const g = this.g, X = this.X(x), Y = this.Y(y); g.beginPath();
    if (kind === 's') g.rect(X - r * .9, Y - r * .9, r * 1.8, r * 1.8);
    else if (kind === 't') { g.moveTo(X, Y - r * 1.15); g.lineTo(X + r * 1.1, Y + r * .85); g.lineTo(X - r * 1.1, Y + r * .85); g.closePath(); }
    else if (kind === 'd') { g.moveTo(X, Y - r * 1.3); g.lineTo(X + r * 1.3, Y); g.lineTo(X, Y + r * 1.3); g.lineTo(X - r * 1.3, Y); g.closePath(); }
    else if (kind === 'x') { g.moveTo(X - r, Y - r); g.lineTo(X + r, Y + r); g.moveTo(X + r, Y - r); g.lineTo(X - r, Y + r); g.lineWidth = 2; g.strokeStyle = c; g.stroke(); return; }
    else g.arc(X, Y, r, 0, 7);
    if (kind === 'o' && ring === 'hollow') { g.lineWidth = 2; g.strokeStyle = c; g.stroke(); return; }
    g.fillStyle = c; g.fill(); if (ring) { g.lineWidth = 1.5; g.strokeStyle = ring; g.stroke(); }
  }
  line(pts, c = T.ink, w = 2, dash = []) { const g = this.g; g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](this.X(x), this.Y(y))); g.strokeStyle = c; g.lineWidth = w; g.setLineDash(dash); g.lineJoin = 'round'; g.stroke(); g.setLineDash([]); }
  fn(f, c, w = 2, dash, n = 160) { const [a, b] = this.o.x; this.line(range(n + 1).map(i => { const x = lerp(a, b, i / n); return [x, clamp(f(x), this.o.y[0] - 1e3 * (this.o.y[1] - this.o.y[0]), this.o.y[1] + 1e3 * (this.o.y[1] - this.o.y[0]))]; }), c, w, dash); }
  /* line w0*x + w1*y + b = c */
  hyper(w, b, c, w_, dash, off = 0) {
    const { x, y } = this.o; if (Math.abs(w[1]) > Math.abs(w[0])) this.line(x.map(v => [v, (off - b - w[0] * v) / w[1]]), c, w_, dash);
    else if (Math.abs(w[0]) > 1e-9) this.line(y.map(v => [(off - b - w[1] * v) / w[0], v]), c, w_, dash);
  }
  rect(x0, y0, x1, y1, fill, stroke) { const g = this.g, a = this.X(x0), b = this.Y(y1), w = this.X(x1) - a, h = this.Y(y0) - b; if (fill) { g.fillStyle = fill; g.fillRect(a, b, w, h); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.5; g.strokeRect(a, b, w, h); } }
  /* background field: fn(x,y) -> number, cached under key; col(value) -> css */
  heat(key, fn, col, n = 64) {
    const { x, y } = this.o, m = Math.round(n * .62);
    if (this.memo.key !== key) { this.memo = { key, v: range(m * n).map(i => fn(lerp(x[0], x[1], (i % n + .5) / n), lerp(y[0], y[1], (Math.floor(i / n) + .5) / m))) }; }
    const o = this.off || (this.off = document.createElement('canvas')), q = o.getContext('2d'), g = this.g; o.width = n; o.height = m;
    this.memo.v.forEach((v, i) => { const c = col(v); if (!c) return; q.fillStyle = c; q.fillRect(i % n, m - 1 - Math.floor(i / n), 1, 1); });
    g.imageSmoothingEnabled = false; g.drawImage(o, this.X(x[0]), this.Y(y[1]), this.X(x[1]) - this.X(x[0]), this.Y(y[0]) - this.Y(y[1]));
  }
  /* pts(): array; at(p): [x,y]; move(p,x,y); tap(x,y) */
  drag({ pts, at, move, tap, hover }) {
    let cur = null; const cv = this.cv;
    const loc = e => { const r = cv.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return [t.clientX - r.left, t.clientY - r.top]; };
    const hit = ([px, py]) => { let b = null, bd = 26; if (pts) for (const p of pts()) { const [x, y] = at(p), d = Math.hypot(this.X(x) - px, this.Y(y) - py); if (d < bd) { bd = d; b = p; } } return b; };
    const inX = px => clamp(this.iX(px), ...this.o.x), inY = py => clamp(this.iY(py), ...this.o.y);
    cv.addEventListener('touchstart', e => { if (hit(loc(e))) e.preventDefault(); }, { passive: false });
    cv.addEventListener('pointerdown', e => { const l = loc(e); cur = hit(l); if (cur) cv.setPointerCapture(e.pointerId); else if (tap) tap(inX(l[0]), inY(l[1])); });
    cv.addEventListener('pointermove', e => { const l = loc(e); if (cur) move(cur, inX(l[0]), inY(l[1])); else { cv.style.cursor = hit(l) ? 'grab' : ''; if (hover) hover(inX(l[0]), inY(l[1])); } });
    for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { cur = null; });
    if (hover) cv.addEventListener('pointerleave', () => hover(null));
  }
}

/* ---------- 3D view on three.js: orbit, labels, theme-aware materials ---------- */
const views = new Set();
/* Browsers cap the number of live WebGL contexts (about 8 on phones, 16 on desktop),
   so every 3D view renders with this one renderer and copies the picture to its own canvas. */
let gl = null;
function sharedRenderer() {
  if (!gl) {
    gl = new THREE.WebGLRenderer({ antialias: true, alpha: true }); gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    gl.domElement.addEventListener('webglcontextrestored', () => { for (const v of views) v.dirty = true; kick(); });
  }
  return gl;
}
class View3 {
  constructor(host, { cam = [9, .75, 1.05], look = [0, 1, 0], spin = .12, alt = '3D scene', h = .66, max = 480, bare } = {}) {
    this.host = host; host.classList.add('v3'); this.r = cam[0]; this.th = cam[1]; this.ph = cam[2]; this.look = look; this.spin = calm ? 0 : spin; this.hr = h; this.max = max;
    this.mats = {}; this.labels = []; this.ok = false; this.dirty = true; this.on = false;
    try {
      this.R = sharedRenderer();
    } catch (e) { host.innerHTML = '<p class="no3d">The 3D view (WebGL) could not run in this browser. The other tools still work.</p>'; this.S = null; return; }
    this.ok = true; const cv = this.cv = document.createElement('canvas'); this.g = cv.getContext('2d'); host.append(cv);
    cv.tabIndex = 0; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', alt + '. Use the arrow keys to rotate.');
    this.S = new THREE.Scene(); this.C = new THREE.PerspectiveCamera(42, 1, .1, 100);
    this.S.add(new THREE.HemisphereLight(0xffffff, 0x8890a8, .85)); const L = new THREE.DirectionalLight(0xffffff, .5); L.position.set(4, 9, 5); this.S.add(L);
    let p = null; cv.addEventListener('pointerdown', e => { p = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); this.spin = 0; });
    cv.addEventListener('pointermove', e => { if (!p) return; this.turn(-(e.clientX - p[0]) * .008, -(e.clientY - p[1]) * .006); p = [e.clientX, e.clientY]; });
    for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { p = null; });
    cv.addEventListener('keydown', e => { const k = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, -.08], ArrowDown: [0, .08] }[e.key]; if (k) { e.preventDefault(); this.spin = 0; this.turn(...k); } });
    if (!bare) {
      const z = document.createElement('div'); z.className = 'zoom'; z.innerHTML = '<button type="button" aria-label="Zoom in">+</button><button type="button" aria-label="Zoom out">−</button>'; host.append(z);
      z.children[0].onclick = () => this.zoom(.85); z.children[1].onclick = () => this.zoom(1.18);
      const t = document.createElement('span'); t.className = 'hint'; t.textContent = 'Drag to rotate the scene'; host.append(t);
    }
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(host);
    this.io = new IntersectionObserver(e => { this.on = e[e.length - 1].isIntersecting; this.dirty = true; kick(); }); this.io.observe(cv);
    onTheme.add(() => { for (const k in this.mats) this.mats[k].color.set(this.css(this.mats[k].userData.n)); if (this.retheme) this.retheme(); this.dirty = true; });
    views.add(this); this.size();
  }
  css(n) { return T[n] || n; }
  zoom(k) { this.r = clamp(this.r * k, 4, 22); this.dirty = true; kick(); }
  turn(a, b) { this.th += a; this.ph = clamp(this.ph + b, .12, 1.65); this.dirty = true; kick(); }
  size() { const w = this.host.clientWidth; if (!w) return; const h = clamp(w * this.hr, 290, this.max); this.w = w; this.h = h; this.cv.style.height = h + 'px'; this.C.aspect = w / h; this.fit = w / h < 1.25 ? 1.25 / (w / h) : 1; this.C.updateProjectionMatrix(); this.dirty = true; kick(); }
  mat(n, o = {}) { const k = n + JSON.stringify(o); if (!this.mats[k]) { const { basic, ...r } = o; const M = basic ? THREE.MeshBasicMaterial : THREE.MeshLambertMaterial; const m = new M({ color: new THREE.Color(this.css(n)), side: THREE.DoubleSide, transparent: 'opacity' in r, depthWrite: !('opacity' in r), ...r }); m.userData.n = n; this.mats[k] = m; } return this.mats[k]; }
  lmat(n, op = 1) { const k = 'L' + n + op; if (!this.mats[k]) { const m = new THREE.LineBasicMaterial({ color: new THREE.Color(this.css(n)), transparent: op < 1, opacity: op }); m.userData.n = n; this.mats[k] = m; } return this.mats[k]; }
  mesh(geo, n, o) { const m = new THREE.Mesh(geo, this.mat(n, o)); this.S.add(m); return m; }
  ball(x, y, z, n, r = .1) { const m = this.mesh(View3.sph || (View3.sph = new THREE.SphereGeometry(1, 18, 14)), n); m.scale.setScalar(r); m.position.set(x, y, z); return m; }
  box(w, h, d, n, o) { return this.mesh(new THREE.BoxGeometry(w, h, d), n, o); }
  /* polyline that can be updated with .put(points) */
  path(pts, n = 'ink', op = 1, seg) {
    const g = new THREE.BufferGeometry(), l = new (seg ? THREE.LineSegments : THREE.Line)(g, this.lmat(n, op)); l.frustumCulled = false; this.S.add(l);
    l.put = p => { g.setAttribute('position', new THREE.Float32BufferAttribute(p.flat(), 3)); this.dirty = true; }; l.put(pts); return l;
  }
  /* thick line as a cylinder between two points */
  rod(a, b, n, r = .025) { const m = this.mesh(new THREE.CylinderGeometry(1, 1, 1, 10), n); m.put = (p, q) => { const A = new THREE.Vector3(...p), B = new THREE.Vector3(...q), d = B.clone().sub(A), L = d.length() || 1e-4; m.position.copy(A).addScaledVector(d, .5); m.scale.set(r, L, r); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); this.dirty = true; }; m.put(a, b); return m; }
  floor(s = 4, n = 8, y = 0) { const p = []; for (let i = 0; i <= n; i++) { const t = lerp(-s, s, i / n); p.push([t, y, -s], [t, y, s], [-s, y, t], [s, y, t]); } return this.path(p, 'mute', .28, true); }
  label(t, pos, cls = '') { const el = document.createElement('span'); el.className = 'lab ' + cls; el.textContent = t; this.host.append(el); const l = { el, pos, show: true, set: s => { el.textContent = s; this.dirty = true; } }; this.labels.push(l); return l; }
  /* height field over [-s,s]^2 in world units; col(h,x,z) -> css colour */
  surface(s, n, col, op = 1, lines = 'ink') {
    const g = new THREE.BufferGeometry(), N = n + 1, pos = new Float32Array(N * N * 3), cl = new Float32Array(N * N * 3), idx = [];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * N + i; idx.push(a, a + N, a + 1, a + 1, a + N, a + N + 1); }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: op < 1, opacity: op, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 })); m.frustumCulled = false; this.S.add(m);
    const st = Math.max(1, Math.round(n / 14)), wire = this.path([[0, 0, 0]], lines, .3, true);
    m.put = f => {
      this.lastF = f; const at = (i, j) => { const k = (j * N + i) * 3; return [pos[k], pos[k + 1] + .006, pos[k + 2]]; };
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = lerp(-s, s, i / n), z = lerp(-s, s, j / n), h = f(x, z, i, j), k = (j * N + i) * 3; pos[k] = x; pos[k + 1] = h; pos[k + 2] = z; const c = rgb(col(h, x, z)); cl[k] = c[0] / 255; cl[k + 1] = c[1] / 255; cl[k + 2] = c[2] / 255; }
      g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; g.computeVertexNormals();
      const w = []; for (let j = 0; j <= n; j += st) for (let i = 0; i < n; i++) { w.push(at(i, j), at(i + 1, j), at(j, i), at(j, i + 1)); } wire.put(w); this.dirty = true;
    };
    m.redo = () => m.put(this.lastF); return m;
  }
  draw() {
    const R = this.R, d = R.getPixelRatio(), w = this.w, h = this.h, pw = Math.floor(w * d), ph = Math.floor(h * d), cv = this.cv;
    if (R.getContext().isContextLost()) return;
    if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
    /* the shared buffer only grows; each view uses its bottom-left corner */
    const s = R.getSize(new THREE.Vector2()); if (w > s.x || h > s.y) R.setSize(Math.max(w, s.x), Math.max(h, s.y), false);
    R.setViewport(0, 0, w, h); R.render(this.S, this.C);
    this.g.clearRect(0, 0, pw, ph); this.g.drawImage(R.domElement, 0, R.domElement.height - ph, pw, ph, 0, 0, pw, ph);
  }
  frame(dt) {
    if (!this.ok) return false; if (this.spin) { this.th += this.spin * dt; this.dirty = true; }
    if (this.tick && this.tick(dt)) this.dirty = true;
    if (this.dirty && this.w) {
      this.dirty = false; const [x, y, z] = this.look, r = this.r * (this.fit || 1), s = Math.sin(this.ph);
      this.C.position.set(x + r * s * Math.sin(this.th), y + r * Math.cos(this.ph), z + r * s * Math.cos(this.th)); this.C.lookAt(x, y, z); this.C.updateMatrixWorld();
      this.draw(); const v = new THREE.Vector3();
      for (const l of this.labels) { const p = typeof l.pos === 'function' ? l.pos() : l.pos; v.set(...p).project(this.C); const vis = l.show && v.z < 1; l.el.style.display = vis ? '' : 'none'; if (vis) l.el.style.transform = `translate(-50%,-50%) translate(${(v.x + 1) / 2 * this.w}px,${(1 - v.y) / 2 * this.h}px)`; }
    }
    return true;
  }
}
let raf = 0, last = 0;
function loop(t) { raf = 0; const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; let live = false; for (const v of views) if (v.on) { v.frame(dt); live = true; } if (live) raf = requestAnimationFrame(loop); }
function kick() { if (!raf) raf = requestAnimationFrame(loop); }

/* ---------- control panel ---------- */
let uid = 0;
function ui(host) {
  host.innerHTML = '<div class="stage" dir="ltr"></div><div class="side"></div>';
  const stage = host.children[0], side = host.children[1], add = (html, cls) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; side.append(d); return d; };
  const key = host.dataset.sim;
  return {
    stage, side,
    sub(cls = 'sub') { const d = document.createElement('div'); d.className = cls; stage.append(d); return d; },
    range(label, a, b, st, v, on, f = x => x) {
      const id = `${key}-${++uid}`, d = add(`<label for="${id}"><span>${label}</span><output for="${id}" dir="ltr"></output></label><input dir="ltr" type="range" id="${id}" min="${a}" max="${b}" step="${st}" value="${v}">`, 'ctl');
      const i = $('input', d), o = $('output', d), paint = () => { o.textContent = f(+i.value); i.style.setProperty('--p', (i.value - i.min) / (i.max - i.min) * 100 + '%'); };
      i.oninput = () => { paint(); on(+i.value); }; paint();
      return { el: d, get v() { return +i.value; }, set(x, lim) { if (lim) { i.min = lim[0]; i.max = lim[1]; i.step = lim[2]; } i.value = x; paint(); } };
    },
    seg(label, opts, v, on) {
      const d = add(`<span>${label}</span><div class="seg" role="group" aria-label="${label}">${opts.map(([k, t]) => `<button type="button" data-k="${k}">${t}</button>`).join('')}</div>`, 'ctl');
      const s = { el: d, v, set(k) { s.v = k; $$('button', d).forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(k))); } };
      d.onclick = e => { const b = e.target.closest('button'); if (b) { s.set(b.dataset.k); on(b.dataset.k); } }; s.set(v); return s;
    },
    btns(list) { const d = add(list.map(([t, , p]) => `<button type="button" class="${p ? 'go' : ''}">${t}</button>`).join(''), 'btns'); return [...d.children].map((b, i) => { b.onclick = () => list[i][1](b); return b; }); },
    stats() { const d = add('', 'stats'); d.setAttribute('aria-live', 'polite'); return rows => { d.innerHTML = rows.map(([k, v, c]) => `<div class="${c || ''}"><span>${/^[^\u0600-\u06ff]*$/.test(k) ? num(k) : k}</span><b dir="auto">${v}</b></div>`).join(''); }; },
    note() { const d = add('', 'note'); d.setAttribute('aria-live', 'polite'); return h => { d.innerHTML = h; }; }
  };
}
/* runs f(dt) each ~ms while on; stops when the sim is off screen */
function ticker(host, ms, f) { let id = 0, on = false; const io = new IntersectionObserver(e => { on = e[e.length - 1].isIntersecting; }); io.observe(host); return { get run() { return !!id; }, start() { if (!id) id = setInterval(() => { if (on && f() === false) this.stop(); }, ms); }, stop() { clearInterval(id); id = 0; if (this.end) this.end(); } }; }

/* ---------- algorithms (all run live in the page) ---------- */
function solve(A, b) { const n = b.length, M = A.map((r, i) => [...r, b[i]]); for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k;[M[i], M[p]] = [M[p], M[i]]; const d = M[i][i] || 1e-12; for (let k = i + 1; k < n; k++) { const f = M[k][i] / d; for (let j = i; j <= n; j++) M[k][j] -= f * M[i][j]; } } const x = Array(n).fill(0); for (let i = n - 1; i >= 0; i--) x[i] = (M[i][n] - sum(range(n - i - 1).map(k => M[i][i + 1 + k] * x[i + 1 + k]))) / (M[i][i] || 1e-12); return x; }
/* polynomial regression with optional ridge / lasso on standardised powers. x expected in [-1,1] */
function polyfit(xs, ys, deg, how = 'none', lam = 0) {
  const n = xs.length, yb = mean(ys); if (!deg) return { w: [], f: () => yb };
  const mu = [], sd = [], Z = range(deg).map(j => { const c = xs.map(x => x ** (j + 1)), m = mean(c), s = Math.sqrt(mean(c.map(v => (v - m) ** 2))) || 1; mu.push(m); sd.push(s); return c.map(v => (v - m) / s); });
  const r = ys.map(y => y - yb); let w;
  if (how === 'lasso') {
    w = Array(deg).fill(0); const e = [...r];
    for (let it = 0; it < 3000; it++) { let mv = 0; for (let j = 0; j < deg; j++) { let c = 0; const z = Z[j]; for (let i = 0; i < n; i++) c += z[i] * e[i]; c = c / n + w[j]; const nw = Math.sign(c) * Math.max(0, Math.abs(c) - lam), d = nw - w[j]; if (d) { for (let i = 0; i < n; i++) e[i] -= d * z[i]; w[j] = nw; mv = Math.max(mv, Math.abs(d)); } } if (mv < 1e-6) break; }
  } else { const l = how === 'ridge' ? lam : 1e-9; w = solve(range(deg).map(a => range(deg).map(b => sum(Z[a].map((v, i) => v * Z[b][i])) / n + (a === b ? l : 0))), Z.map(z => sum(z.map((v, i) => v * r[i])) / n)); }
  return { w, f: x => { let s = yb, p = 1; for (let j = 0; j < deg; j++) { p *= x; s += w[j] * (p - mu[j]) / sd[j]; } return s; } };
}
/* points are {x,y,c} with c 0/1 */
function knn(P, q, k, metric = 'e', weighted) {
  const d = P.map(p => ({ p, d: metric === 'm' ? Math.abs(p.x - q.x) + Math.abs(p.y - q.y) : Math.hypot(p.x - q.x, p.y - q.y) })).sort((a, b) => a.d - b.d), v = [0, 0];
  for (let i = 0; i < Math.min(k, d.length); i++) v[d[i].p.c] += weighted ? 1 / (d[i].d + 1e-6) : 1; return { d, v, c: v[1] > v[0] ? 1 : 0 };
}
const gini = (a, b) => { const n = a + b; return n ? 1 - (a / n) ** 2 - (b / n) ** 2 : 0; };
const entropy = (a, b) => { const n = a + b; return n ? -sum([a, b].map(v => v ? v / n * Math.log2(v / n) : 0)) : 0; };
/* CART, optional sample weights and random feature choice */
function grow(P, depth, r, lv = 0) {
  const n1 = sum(P.map(p => p.c)), n0 = P.length - n1, N = { n: P.length, n0, n1, c: n1 > n0 ? 1 : 0, g: gini(n0, n1), lv }; if (lv >= depth || !n0 || !n1 || P.length < 2) return N;
  let best = null; const F = r ? [r() < .5 ? 'x' : 'y'] : ['x', 'y'];
  for (const k of F) { const S = [...P].sort((a, b) => a[k] - b[k]); let l0 = 0, l1 = 0; for (let i = 0; i < S.length - 1; i++) { S[i].c ? l1++ : l0++; if (S[i][k] === S[i + 1][k]) continue; const nl = i + 1, g = (nl * gini(l0, l1) + (S.length - nl) * gini(n0 - l0, n1 - l1)) / S.length; if (!best || g < best.g - 1e-12) best = { g, k, t: (S[i][k] + S[i + 1][k]) / 2 }; } }
  if (!best) return N; N.k = best.k; N.t = best.t; N.split = best.g;
  N.L = grow(P.filter(p => p[N.k] <= N.t), depth, r, lv + 1); N.R = grow(P.filter(p => p[N.k] > N.t), depth, r, lv + 1); return N;
}
const treeAt = (N, p) => { while (N.L) N = p[N.k] <= N.t ? N.L : N.R; return N.c; };
const acc = (P, f) => mean(P.map(p => +(f(p) === p.c)));
/* linear soft-margin SVM, simplified SMO */
function svm(P, C) {
  const n = P.length, y = P.map(p => p.c ? 1 : -1), a = Array(n).fill(0), K = P.map(p => P.map(q => p.x * q.x + p.y * q.y)); let b = 0; const r = rng(7);
  const f = i => { let s = b; for (let j = 0; j < n; j++) if (a[j]) s += a[j] * y[j] * K[i][j]; return s; };
  for (let pass = 0, it = 0; pass < 12 && it < 900; it++) {
    let ch = 0; for (let i = 0; i < n; i++) {
      const Ei = f(i) - y[i]; if (!((y[i] * Ei < -1e-3 && a[i] < C) || (y[i] * Ei > 1e-3 && a[i] > 0))) continue;
      let j = Math.floor(r() * (n - 1)); if (j >= i) j++; const Ej = f(j) - y[j], ai = a[i], aj = a[j];
      const lo = y[i] !== y[j] ? Math.max(0, aj - ai) : Math.max(0, ai + aj - C), hi = y[i] !== y[j] ? Math.min(C, C + aj - ai) : Math.min(C, ai + aj); if (hi - lo < 1e-9) continue;
      const eta = 2 * K[i][j] - K[i][i] - K[j][j]; if (eta >= 0) continue; const nj = clamp(aj - y[j] * (Ei - Ej) / eta, lo, hi); if (Math.abs(nj - aj) < 1e-6) continue;
      const ni = ai + y[i] * y[j] * (aj - nj), b1 = b - Ei - y[i] * (ni - ai) * K[i][i] - y[j] * (nj - aj) * K[i][j], b2 = b - Ej - y[i] * (ni - ai) * K[i][j] - y[j] * (nj - aj) * K[j][j];
      a[i] = ni; a[j] = nj; b = ni > 0 && ni < C ? b1 : nj > 0 && nj < C ? b2 : (b1 + b2) / 2; ch++;
    } pass = ch ? 0 : pass + 1;
  }
  const w = [sum(a.map((v, i) => v * y[i] * P[i].x)), sum(a.map((v, i) => v * y[i] * P[i].y))]; return { w, b, a };
}
/* k-means on arrays of vectors */
const d2 = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += (a[i] - b[i]) ** 2; return s; };
const kAssign = (P, C) => P.map(p => { let b = 0, bd = Infinity; C.forEach((c, i) => { const d = d2(p, c); if (d < bd) { bd = d; b = i; } }); return b; });
const kUpdate = (P, L, C) => C.map((c, k) => { const M = P.filter((_, i) => L[i] === k); return M.length ? c.map((_, j) => mean(M.map(m => m[j]))) : c; });
const inertia = (P, L, C) => sum(P.map((p, i) => d2(p, C[L[i]])));
const kInit = (P, k, r) => { const s = new Set(); while (s.size < k) s.add(Math.floor(r() * P.length)); return [...s].map(i => [...P[i]]); };
function kmeans(P, k, r) { let C = kInit(P, k, r), L = kAssign(P, C); for (let i = 0; i < 60; i++) { C = kUpdate(P, L, C); const N = kAssign(P, C); if (N.every((v, j) => v === L[j])) break; L = N; } return { C, L, J: inertia(P, L, C) }; }
const kBest = (P, k, r, n = 10) => range(n).map(() => kmeans(P, k, r)).reduce((a, b) => b.J < a.J ? b : a);
function dbscan(P, eps, m) {
  const nb = P.map(p => range(P.length).filter(j => d2(p, P[j]) <= eps * eps + 1e-9)), core = nb.map(n => n.length >= m), L = P.map(() => -1); let k = 0;
  P.forEach((_, i) => { if (!core[i] || L[i] >= 0) return; const q = [i]; L[i] = k; while (q.length) { const u = q.pop(); if (!core[u]) continue; for (const v of nb[u]) if (L[v] < 0) { L[v] = k; q.push(v); } } k++; }); return { L, core, nb, k };
}
function silhouette(P, L) { const ks = [...new Set(L.filter(l => l >= 0))]; if (ks.length < 2) return NaN; const s = []; P.forEach((p, i) => { if (L[i] < 0) return; const m = {}; for (const k of ks) { const d = []; P.forEach((q, j) => { if (j !== i && L[j] === k) d.push(Math.sqrt(d2(p, q))); }); m[k] = d.length ? mean(d) : null; } const a = m[L[i]]; if (a === null) { s.push(0); return; } const b = Math.min(...ks.filter(k => k !== L[i]).map(k => m[k])); s.push((b - a) / Math.max(a, b)); }); return mean(s); }
/* eigen-decomposition of a small symmetric matrix (Jacobi), sorted by eigenvalue */
function eig(A) { const n = A.length; A = A.map(r => [...r]); const V = range(n).map(i => range(n).map(j => +(i === j))); for (let s = 0; s < 60; s++) for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { if (Math.abs(A[p][q]) < 1e-12) continue; const t = .5 * Math.atan2(2 * A[p][q], A[q][q] - A[p][p]), c = Math.cos(t), z = Math.sin(t); for (let k = 0; k < n; k++) { const a = A[k][p], b = A[k][q]; A[k][p] = c * a - z * b; A[k][q] = z * a + c * b; } for (let k = 0; k < n; k++) { const a = A[p][k], b = A[q][k]; A[p][k] = c * a - z * b; A[q][k] = z * a + c * b; } for (let k = 0; k < n; k++) { const a = V[k][p], b = V[k][q]; V[k][p] = c * a - z * b; V[k][q] = z * a + c * b; } } return range(n).map(i => ({ l: A[i][i], v: V.map(r => r[i]) })).sort((a, b) => b.l - a.l); }
function cov(P) { const m = P[0].map((_, j) => mean(P.map(p => p[j]))); return { m, S: m.map((_, a) => m.map((_, b) => mean(P.map(p => (p[a] - m[a]) * (p[b] - m[b]))))) }; }
const phi = z => { const t = 1 / (1 + .2316419 * Math.abs(z)), d = .3989423 * Math.exp(-z * z / 2), p = d * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };
const sigm = z => 1 / (1 + Math.exp(-z));
const SIM = {};
