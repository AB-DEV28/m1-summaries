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
  const R = u.range('الخطوة', 0, 1, 1, 0, v => { tk.stop(); go(v); }, v => `${Math.min(v, S.length - 1)} / ${Math.max(0, S.length - 1)}`);
  const B = u.btns([['التالي', () => { tk.stop(); go(i + 1); }, 1], ['السابق', () => { tk.stop(); go(i - 1); }], ['شغّل', () => { if (tk.run) tk.stop(); else { if (i >= S.length - 1) go(0); tk.start(); B[2].textContent = 'أوقف'; } }]]);
  const tk = ticker(host, ms, () => { go(i + 1); return i < S.length - 1; }); tk.end = () => { B[2].textContent = 'شغّل'; };
  return { load(s, at = 0, play) { tk.stop(); S = s; go(at); if (play) { tk.start(); B[2].textContent = 'أوقف'; } }, get i() { return i; }, get n() { return S.length; } };
}
/* objects of a 3D scene that are rebuilt at each step */
class Bag { constructor(v) { this.v = v; this.o = []; this.l = []; } add(m) { this.o.push(m); return m; } label(t, pos, cls) { const l = this.v.label(t, pos, cls); this.l.push(l); return l; } clear() { this.o.forEach(m => { this.v.S.remove(m); if (m.geometry && !m.keep) m.geometry.dispose(); }); this.l.forEach(l => l.el.remove()); this.v.labels = this.v.labels.filter(l => !this.l.includes(l)); this.o = []; this.l = []; this.v.dirty = true; kick(); } }
const unit = () => View3.cube || (View3.cube = new THREE.BoxGeometry(1, 1, 1));
View3.prototype.block = function (x, y, z, w, h, d, n, o) { const m = this.mesh(unit(), n, o); m.keep = 1; m.scale.set(w, Math.max(h, .002), d); m.position.set(x, y + h / 2, z); return m; };
/* shaded area under f between a and b, and bars of a probability mass function */
Plot.prototype.area = function (f, a, b, c, n = 120) { const g = this.g; if (b <= a) return; g.beginPath(); g.moveTo(this.X(a), this.Y(0)); for (let i = 0; i <= n; i++) { const x = lerp(a, b, i / n); g.lineTo(this.X(x), this.Y(Math.min(f(x), this.o.y[1] * 2))); } g.lineTo(this.X(b), this.Y(0)); g.fillStyle = c; g.fill(); };
Plot.prototype.bars = function (P, c, w = .36) { P.forEach(([x, p]) => { if (p > 0) this.rect(x - w, 0, x + w, p, typeof c === 'function' ? c(x) : c); }); };
