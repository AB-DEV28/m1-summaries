'use strict';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ltr = s => `<bdi dir="ltr">${s}</bdi>`;
/* text or number box */
function field(u, label, val, on, { max = 40, mode = 'text' } = {}) {
  const id = `${u.side.parentNode.dataset.sim}-t${++uid}`, d = document.createElement('div'); d.className = 'ctl'; d.innerHTML = `<label for="${id}"><span>${label}</span></label><input class="tx" dir="ltr" id="${id}" maxlength="${max}" inputmode="${mode}" autocomplete="off" spellcheck="false">`; u.side.append(d);
  const i = $('input', d); i.value = val; i.oninput = () => on(i.value); return { el: d, get v() { return i.value; }, set(v) { i.value = v; }, input: i };
}
/* replays a list of steps with back / next / play and a scrubber */
function stepper(host, u, show, ms = 750) {
  let S = [], i = 0; const go = k => { i = clamp(k, 0, S.length - 1); R.set(i, [0, Math.max(1, S.length - 1), 1]); show(S[i], i, S); B[0].disabled = i >= S.length - 1; B[1].disabled = !i; };
  const R = u.range('Step', 0, 1, 1, 0, v => { tk.stop(); go(v); }, v => `${Math.min(v, S.length - 1)} / ${Math.max(0, S.length - 1)}`);
  const B = u.btns([['Next', () => { tk.stop(); go(i + 1); }, 1], ['Back', () => { tk.stop(); go(i - 1); }], ['Play', () => { if (tk.run) tk.stop(); else { if (i >= S.length - 1) go(0); tk.start(); B[2].textContent = 'Pause'; } }]]);
  const tk = ticker(host, ms, () => { go(i + 1); return i < S.length - 1; }); tk.end = () => { B[2].textContent = 'Play'; };
  return { load(s, at = 0, play) { tk.stop(); S = s; go(at); if (play) { tk.start(); B[2].textContent = 'Pause'; } }, get i() { return i; }, get n() { return S.length; } };
}
/* tree drawing on canvas; nodes glide between snapshots by key */
class TreeView {
  constructor(host, { style, h = .56, min = 280, max = 440, alt }) {
    this.pos = new Map(); this.snap = []; this.hi = []; this.style = style;
    this.p = new Plot(host, { axes: false, h, min, max, pad: [26, 14, 22, 14], x: [0, 1], y: [0, 1], alt, over: p => this.draw(p) });
  }
  show(s, hi = [], kind) {
    this.snap = s; this.hi = hi; this.kind = kind; const n = Math.max(...s.map(d => d.x), 0) + 1, D = Math.max(3, ...s.map(d => d.y)); const np = new Map();
    s.forEach(d => { const t = [((d.x + .5) / n - .5) * Math.min(1, n / 5) + .5, d.y / D], o = this.pos.get(d.k); np.set(d.k, { t, c: o ? o.c : [...t] }); }); this.pos = np; if (calm) np.forEach(v => { v.c = v.t; }); cancelAnimationFrame(this.raf); const go = () => { let m = false; this.pos.forEach(v => { v.c = v.c.map((x, i) => { const d = v.t[i] - x; if (Math.abs(d) > .002) { m = true; return x + d * .2; } return v.t[i]; }); }); this.p.render(); if (m) this.raf = requestAnimationFrame(go); }; go();
  }
  draw(p) {
    if (!p.w) return; const g = p.g, X = v => p.o.pad[3] + v * (p.w - p.o.pad[1] - p.o.pad[3]), Y = v => p.o.pad[0] + v * (p.h - p.o.pad[0] - p.o.pad[2]), n = this.snap.length, r = clamp((p.w / Math.max(n, 6)) * .46, 9, 19);
    if (!n) { p.text('The tree is empty', p.w / 2, p.h / 2, T.mute); return; }
    g.lineWidth = 2; g.strokeStyle = T.mute; this.snap.forEach(d => { if (d.p === null) return; const a = this.pos.get(d.k).c, b = this.pos.get(d.p).c; g.beginPath(); g.moveTo(X(a[0]), Y(a[1])); g.lineTo(X(b[0]), Y(b[1])); g.stroke(); });
    this.snap.forEach(d => { const [x, y] = this.pos.get(d.k).c, s = this.style(d), hi = this.hi.includes(d.k); g.beginPath(); g.arc(X(x), Y(y), r, 0, 7); g.fillStyle = s.fill; g.fill(); g.lineWidth = 1.5; g.strokeStyle = s.ring || s.fill; g.stroke(); if (hi) { g.beginPath(); g.arc(X(x), Y(y), r + 4, 0, 7); g.lineWidth = 3; g.strokeStyle = this.kind === 'bad' ? T.b : this.kind === 'ok' ? T.c : T.a; g.stroke(); } p.text(String(s.t ?? d.k), X(x), Y(y) + 1, s.ink || '#fff', 'center', r > 14 ? 14 : 11, 1); if (s.badge !== undefined) p.text(s.badge, X(x) + r + 9, Y(y) - r + 2, s.bc || T.mute, 'center', 13, 1); });
  }
}
/* objects of a 3D scene that are rebuilt at each step */
class Bag { constructor(v) { this.v = v; this.o = []; this.l = []; } add(m) { this.o.push(m); return m; } label(t, pos, cls) { const l = this.v.label(t, pos, cls); this.l.push(l); return l; } clear() { this.o.forEach(m => { this.v.S.remove(m); if (m.geometry && !m.keep) m.geometry.dispose(); }); this.l.forEach(l => l.el.remove()); this.v.labels = this.v.labels.filter(l => !this.l.includes(l)); this.o = []; this.l = []; this.v.dirty = true; kick(); } }
const unit = () => View3.cube || (View3.cube = new THREE.BoxGeometry(1, 1, 1));
View3.prototype.block = function (x, y, z, w, h, d, n, o) { const m = this.mesh(unit(), n, o); m.keep = 1; m.scale.set(w, Math.max(h, .002), d); m.position.set(x, y + h / 2, z); return m; };
/* python listings */
const KW = /\b(def|return|if|else|elif|for|while|in|and|or|not|None|True|False|class|import|from|lambda|is|break|continue|pass)\b/g;
const py = s => esc(s).split('\n').map(l => { const i = l.search(/#(?!39;)/); const a = i < 0 ? l : l.slice(0, i), c = i < 0 ? '' : l.slice(i); return a.replace(KW, '<b>$1</b>') + (c ? `<i>${c}</i>` : ''); }).join('\n');
