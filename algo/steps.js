'use strict';
/* Every algorithm here runs for real and records its steps; the page only replays them. */

/* ---------- trees ---------- */
const hgt = n => n ? 1 + Math.max(hgt(n.l), hgt(n.r)) : -1, bfac = n => hgt(n.l) - hgt(n.r);
/* flat picture of a tree: in-order x, depth y */
function snap(root) { const o = []; let i = 0; const go = (n, y, p) => { if (!n || n.nil) return; go(n.l, y + 1, n.k); o.push({ k: n.k, x: i++, y, p, c: n.c, bf: bfacSafe(n) }); go(n.r, y + 1, n.k); }; go(root, 0, null); return o; }
const hs = n => n && !n.nil ? 1 + Math.max(hs(n.l), hs(n.r)) : -1, bfacSafe = n => hs(n.l) - hs(n.r);

class AVL {
  constructor() { this.root = null; this.steps = []; this.rot = 0; }
  say(m, hi = [], kind) { this.steps.push({ m, hi, kind, t: snap(this.root) }); }
  link(p, a, b) { if (!p) this.root = b; else if (p.l === a) p.l = b; else p.r = b; }
  right(z, p) { const y = z.l; z.l = y.r; y.r = z; this.link(p, z, y); return y; }
  left(z, p) { const y = z.r; z.r = y.l; y.l = z; this.link(p, z, y); return y; }
  fix(path) {
    for (let i = path.length - 1; i >= 0; i--) {
      const z = path[i], p = path[i - 1], b = bfac(z); if (Math.abs(b) < 2) continue;
      const heavy = b > 0 ? z.l : z.r, hb = bfac(heavy), type = b > 0 ? (hb >= 0 ? 'LL' : 'LR') : (hb <= 0 ? 'RR' : 'RL');
      this.say(`العقدة ${z.k} اختلّ توازنها: BF = ${b}. الحالة ${type}.`, [z.k, heavy.k], 'bad'); this.rot++;
      if (type === 'LR') { this.left(heavy, z); this.say(`دوران يسار حول ${heavy.k}، فتصبح الحالة LL.`, [heavy.k]); }
      if (type === 'RL') { this.right(heavy, z); this.say(`دوران يمين حول ${heavy.k}، فتصبح الحالة RR.`, [heavy.k]); }
      const y = b > 0 ? this.right(z, p) : this.left(z, p); this.say(`دوران ${b > 0 ? 'يمين' : 'يسار'} حول ${z.k}. صارت ${y.k} مكانها.`, [y.k], 'ok'); path[i] = y;
    }
  }
  insert(k) { const path = []; let n = this.root; while (n) { if (n.k === k) { this.say(`المفتاح ${k} موجود، فلا يُدرج.`, [k]); return; } path.push(n); n = k < n.k ? n.l : n.r; } const N = { k, l: null, r: null }, p = path[path.length - 1]; if (!p) this.root = N; else if (k < p.k) p.l = N; else p.r = N; this.say(`أدرجنا ${k} كما في BST.`, [k]); this.fix(path); }
  remove(k) {
    const path = []; let n = this.root; while (n && n.k !== k) { path.push(n); n = k < n.k ? n.l : n.r; } if (!n) { this.say(`المفتاح ${k} غير موجود.`); return; }
    if (n.l && n.r) { path.push(n); let s = n.r; while (s.l) { path.push(s); s = s.l; } this.say(`${k} لها ابنان: نعوّضها بالخلف (successor) وهو ${s.k}.`, [k, s.k]); const v = s.k; this.link(path[path.length - 1], s, s.r); n.k = v; } else this.link(path[path.length - 1], n, n.l || n.r);
    this.say(`حذفنا ${k}.`, [], ''); this.fix(path);
  }
  ok() { const o = []; let g = true; const go = n => { if (!n) return; go(n.l); o.push(n.k); go(n.r); if (Math.abs(bfac(n)) > 1) g = false; }; go(this.root); return g && o.every((v, i) => !i || o[i - 1] < v); }
}
/* plain BST height for the same insertions */
function bstHeight(keys) { let r = null; for (const k of keys) { const N = { k, l: null, r: null }; if (!r) { r = N; continue; } let n = r; for (; ;) { if (k === n.k) break; const d = k < n.k ? 'l' : 'r'; if (!n[d]) { n[d] = N; break; } n = n[d]; } } return hgt(r); }

class RB {
  constructor() { this.nil = { nil: 1, c: 'B' }; this.root = this.nil; this.steps = []; this.rot = 0; }
  say(m, hi = [], kind) { this.steps.push({ m, hi, kind, t: snap(this.root) }); }
  left(x) { const y = x.r; x.r = y.l; if (!y.l.nil) y.l.p = x; y.p = x.p; if (x.p.nil) this.root = y; else if (x === x.p.l) x.p.l = y; else x.p.r = y; y.l = x; x.p = y; this.rot++; }
  right(x) { const y = x.l; x.l = y.r; if (!y.r.nil) y.r.p = x; y.p = x.p; if (x.p.nil) this.root = y; else if (x === x.p.r) x.p.r = y; else x.p.l = y; y.r = x; x.p = y; this.rot++; }
  insert(k) {
    let p = this.nil, n = this.root; while (!n.nil) { p = n; if (k === n.k) { this.say(`المفتاح ${k} موجود.`, [k]); return; } n = k < n.k ? n.l : n.r; }
    const z = { k, c: 'R', l: this.nil, r: this.nil, p }; if (p.nil) this.root = z; else if (k < p.k) p.l = z; else p.r = z; this.say(`أدرجنا ${k} باللون الأحمر.`, [k]); let x = z;
    while (x.p.c === 'R') {
      const L = x.p === x.p.p.l, g = x.p.p, u = L ? g.r : g.l, un = u.nil ? 'NIL (أسود)' : `${u.k} ${u.c === 'R' ? 'أحمر' : 'أسود'}`;
      if (u.c === 'R') { this.say(`${x.k} وأبوه ${x.p.k} أحمران، والعم ${un}: نعيد التلوين.`, [x.k, x.p.k, u.k], 'bad'); x.p.c = u.c = 'B'; g.c = 'R'; this.say(`الأب ${x.p.k} والعم ${u.k} أسودان، والجد ${g.k} أحمر. نصعد إلى الجد.`, [g.k]); x = g; }
      else {
        const zig = x === (L ? x.p.r : x.p.l); this.say(`${x.k} وأبوه ${x.p.k} أحمران، والعم ${un}، والشكل ${zig ? 'متعرج (zig-zag)' : 'مستقيم'}.`, [x.k, x.p.k, g.k], 'bad');
        if (zig) { x = x.p; L ? this.left(x) : this.right(x); this.say(`دوران ${L ? 'يسار' : 'يمين'} حول الأب ${x.k}، فيصبح الشكل مستقيمًا.`, [x.k, x.p.k]); }
        x.p.c = 'B'; g.c = 'R'; const top = x.p.k; L ? this.right(g) : this.left(g); this.say(`بدّلنا لوني الأب والجد، ثم دوران ${L ? 'يمين' : 'يسار'} حول ${g.k}. ${top} في الأعلى.`, [top], 'ok');
      }
    }
    if (this.root.c === 'R') { this.root.c = 'B'; this.say(`الجذر ${this.root.k} يجب أن يكون أسود دائمًا.`, [this.root.k]); }
  }
  swap(u, v) { if (u.p.nil) this.root = v; else if (u === u.p.l) u.p.l = v; else u.p.r = v; v.p = u.p; }
  remove(k) {
    let z = this.root; while (!z.nil && z.k !== k) z = k < z.k ? z.l : z.r; if (z.nil) { this.say(`المفتاح ${k} غير موجود.`); return; } let x, lost = z.c;
    if (z.l.nil) { x = z.r; this.swap(z, z.r); } else if (z.r.nil) { x = z.l; this.swap(z, z.l); }
    else { let y = z.r; while (!y.l.nil) y = y.l; this.say(`${k} لها ابنان: يعوّضها الخلف ${y.k} ويأخذ لونها.`, [k, y.k]); lost = y.c; x = y.r; if (y.p === z) x.p = y; else { this.swap(y, y.r); y.r = z.r; y.r.p = y; } this.swap(z, y); y.l = z.l; y.l.p = y; y.c = z.c; }
    this.say(`خرج من مكانه لون ${lost === 'R' ? 'أحمر: لا يختل شيء.' : 'أسود: يجب إصلاح عدد السود.'}`, x.nil ? [] : [x.k], lost === 'R' ? 'ok' : 'bad'); if (lost === 'R') return;
    const nm = n => n.nil ? 'NIL' : n.k;
    while (x !== this.root && x.c === 'B') {
      const L = x === x.p.l; let w = L ? x.p.r : x.p.l; const ro = (n, l) => l ? this.left(n) : this.right(n);
      if (w.c === 'R') { w.c = 'B'; x.p.c = 'R'; const o = w.k; ro(x.p, L); w = L ? x.p.r : x.p.l; this.say(`الحالة 1: الأخ ${o} أحمر. تلوين ثم دوران حول ${x.p.k}. الأخ الجديد ${nm(w)}.`, [x.p.k]); }
      const far = L ? w.r : w.l, near = L ? w.l : w.r;
      if (far.c === 'B' && near.c === 'B') { w.c = 'R'; this.say(`الحالة 2: الأخ ${nm(w)} أسود وابناه أسودان. نلوّنه أحمر ونصعد إلى ${x.p.k}.`, [w.k, x.p.k]); x = x.p; }
      else { if (far.c === 'B') { near.c = 'B'; w.c = 'R'; ro(w, !L); w = L ? x.p.r : x.p.l; this.say(`الحالة 3: الابن القريب للأخ أحمر. دوران حول الأخ، ثم الحالة 4.`, [w.k]); } w.c = x.p.c; x.p.c = 'B'; (L ? w.r : w.l).c = 'B'; const o = x.p.k; ro(x.p, L); this.say(`الحالة 4: الابن البعيد للأخ أحمر. دوران حول ${o} وتلوين. انتهينا.`, [w.k], 'ok'); x = this.root; }
    }
    if (x.c === 'R') { x.c = 'B'; this.say(`نلوّن ${nm(x)} بالأسود. انتهينا.`, [x.k], 'ok'); }
  }
  bh() { let n = this.root, b = 0; while (!n.nil) { if (n.c === 'B') b++; n = n.l; } return b; }
  ok() { const o = []; const go = n => { if (n.nil) return 0; if (n.c === 'R' && (n.l.c === 'R' || n.r.c === 'R')) return NaN; const a = go(n.l); o.push(n.k); const b = go(n.r); return a === b ? a + (n.c === 'B' ? 1 : 0) : NaN; }; const h = go(this.root); return this.root.c === 'B' && h === h && o.every((v, i) => !i || o[i - 1] < v); }
}

/* ---------- hashing ---------- */
const PROBE = { lin: (k, i) => i, quad: (k, i) => i * i, dbl: (k, i, R) => i * (R - k % R) };
/* one step per probe; table cells are arrays (chains) */
function hashRun(keys, M, how, R = 7) {
  const t = range(M).map(() => []), S = [{ t: t.map(c => [...c]), path: [], m: 'الجدول فارغ.' }]; let probes = 0, coll = 0, fail = [];
  for (const k of keys) {
    const h = k % M; if (how === 'chain') { probes++; if (t[h].length) coll++; const c = t[h].length; t[h].push(k); S.push({ t: t.map(c => [...c]), k, path: [h], done: 1, m: `h(${k}) = ${k} mod ${M} = ${h}. ${c ? `الخانة فيها ${c}، نضيفه إلى القائمة.` : 'الخانة فارغة.'}` }); continue; }
    const path = []; let ok = false; for (let i = 0; i < 2 * M; i++) { const p = (h + PROBE[how](k, i, R)) % M; if (i >= M && path.includes(p)) break; path.push(p); probes++; const free = !t[p].length; if (free) { t[p].push(k); ok = true; } else coll++; if (free || i < 12) S.push({ t: t.map(c => [...c]), k, path: [...path], done: free, m: `${k}: المحاولة ${i + 1} في الخانة ${p}. ${free ? 'فارغة، نضعه فيها.' : `مشغولة بـ ${t[p][0]}.`}` }); if (free) break; }
    if (!ok) { fail.push(k); S.push({ t: t.map(c => [...c]), k, path: [...new Set(path)], fail: 1, m: `${k}: المحاولات تدور على الخانات ${[...new Set(path)].join('، ')} فقط وكلها مشغولة. فشل الإدراج، فنحتاج إلى Rehashing.` }); }
  } return { t, S, probes, coll, fail };
}

/* ---------- strings ---------- */
function lpsOf(p) { const l = [0]; for (let i = 1, j = 0; i < p.length; i++) { while (j && p[i] !== p[j]) j = l[j - 1]; if (p[i] === p[j]) j++; l[i] = j; } return l; }
const lastOf = p => { const L = {}; [...p].forEach((c, i) => { L[c] = i; }); return L; };
/* each step: s = pattern shift, ok/bad = pattern indexes, m = message, c = comparisons so far */
function matchRun(T, P, how, first = true) {
  const S = [], n = T.length, m = P.length, hits = []; let c = 0; const add = (s, ok, bad, msg, x) => S.push({ s, ok: [...ok], bad, m: msg, c, ...x });
  if (!m || m > n) return { S: [{ s: 0, ok: [], m: 'النمط أطول من النص.', c: 0 }], hits, c };
  if (how === 'bf') { for (let s = 0; s <= n - m; s++) { const ok = []; let j = 0; for (; j < m; j++) { c++; if (T[s + j] === P[j]) { ok.push(j); add(s, ok, null, `T[${s + j}] = P[${j}] = ${P[j]}`); } else { add(s, ok, j, `T[${s + j}] = ${T[s + j]} ≠ P[${j}] = ${P[j]}. نزيح النمط خانة واحدة ونبدأ من جديد.`); break; } } if (j === m) { hits.push(s); add(s, ok, null, `وجدنا النمط في الموضع ${s}.`, { hit: 1 }); if (first) break; } } }
  if (how === 'kmp') { const L = lpsOf(P); let i = 0, j = 0; while (i < n) { c++; const pre = range(j); if (T[i] === P[j]) { i++; j++; add(i - j, range(j), null, `T[${i - 1}] = P[${j - 1}] = ${P[j - 1]}. يتقدم i وj معًا.`); if (j === m) { hits.push(i - m); add(i - m, range(m), null, `وجدنا النمط في الموضع ${i - m}.`, { hit: 1 }); if (first) break; j = L[j - 1]; } } else { add(i - j, pre, j, j ? `عدم تطابق عند i = ${i}. LPS[${j - 1}] = ${L[j - 1]}، إذن j ← ${L[j - 1]} وi لا يتراجع.` : `عدم تطابق وj = 0، إذن i ← ${i + 1}.`); if (j) j = L[j - 1]; else i++; } } }
  if (how === 'bm') { const L = lastOf(P); let s = 0; while (s <= n - m) { const ok = []; let j = m - 1; for (; j >= 0; j--) { c++; if (T[s + j] === P[j]) { ok.push(j); add(s, ok, null, `من اليمين: T[${s + j}] = P[${j}] = ${P[j]}`); } else { const l = L[T[s + j]] ?? -1, d = Math.max(1, j - l); add(s, ok, j, `T[${s + j}] = ${T[s + j]}، آخر ظهور له في P هو ${l}. الإزاحة = max(1, ${j} − (${l})) = ${d}.`); s += d; break; } } if (j < 0) { hits.push(s); add(s, ok, null, `وجدنا النمط في الموضع ${s}.`, { hit: 1 }); if (first) break; s++; } } }
  if (how === 'rk') { const q = 11, v = ch => /\d/.test(ch) ? +ch : ch.charCodeAt(0), b = 10, H = w => [...w].reduce((h, ch) => (h * b + v(ch)) % q, 0), hp = H(P); let sp = 0; for (let s = 0; s <= n - m; s++) { const w = T.slice(s, s + m), h = H(w); if (h !== hp) { add(s, [], null, `hash("${w}") = ${h} ≠ ${hp}. لا نقارن الحروف.`, { h, sp }); continue; } const ok = []; let j = 0; for (; j < m; j++) { c++; if (w[j] === P[j]) ok.push(j); else break; } if (j === m) { hits.push(s); add(s, ok, null, `hash متساوٍ (${h}) والحروف متطابقة: وجدناه في ${s}.`, { hit: 1, h, sp }); if (first) break; } else { sp++; add(s, ok, j, `hash("${w}") = ${h} = ${hp} لكن الحروف مختلفة: spurious hit.`, { h, sp }); } } }
  if (!hits.length) add(S.length ? S[S.length - 1].s : 0, [], null, 'انتهى النص دون العثور على النمط.'); return { S, hits, c };
}

/* ---------- compression ---------- */
const rle = b => { const o = []; for (const x of b) { if (o.length && o[o.length - 1][0] === x) o[o.length - 1][1]++; else o.push([x, 1]); } return o; };
function huff(freq) {
  let id = 0; let Q = Object.entries(freq).map(([s, w]) => ({ s, w, id: id++ })); const S = [{ Q: [...Q], m: 'كل حرف ورقة وزنها تكراره. نرتبها تصاعديًا.' }]; const by = (a, b) => a.w - b.w || a.id - b.id; Q.sort(by); S[0].Q = [...Q];
  if (Q.length === 1) { const c = { [Q[0].s]: '0' }; return { S, root: Q[0], code: c }; }
  while (Q.length > 1) { const [a, b] = Q; const n = { w: a.w + b.w, l: a, r: b, id: id++ }; Q = [...Q.slice(2), n].sort(by); S.push({ Q: [...Q], n, m: `ندمج الأصغرين: ${a.w} + ${b.w} = ${n.w}.` }); }
  const code = {}; const go = (n, c) => { n.code = c; if (n.s !== undefined) code[n.s] = c; else { go(n.l, c + '0'); go(n.r, c + '1'); } }; go(Q[0], ''); return { S, root: Q[0], code };
}
function lzwEnc(t, D0) { const D = { ...D0 }; let nx = Math.max(...Object.values(D0)) + 1, w = '', i = 0; const S = [], out = []; const put = (c) => { out.push(D[w]); const e = c === undefined ? null : [w + c, nx]; if (e) { D[e[0]] = nx++; } S.push({ w, code: D[w], add: e, end: i, out: [...out] }); }; for (const c of t) { if (D[w + c] !== undefined) w += c; else { put(c); w = c; } i++; } if (w) put(); return { S, out }; }
function lzwDec(codes, D0) { const D = {}; for (const k in D0) D[D0[k]] = k; let nx = Math.max(...Object.values(D0)) + 1, prev = null, txt = ''; const S = []; for (const c of codes) { let e, sp = false; if (D[c] !== undefined) e = D[c]; else if (c === nx && prev) { e = prev + prev[0]; sp = true; } else { S.push({ code: c, bad: 1, txt }); break; } let add = null; if (prev) { add = [prev + e[0], nx]; D[nx++] = add[0]; } txt += e; S.push({ code: c, w: e, add, sp, txt }); prev = e; } return { S, txt }; }

/* ---------- paradigms ---------- */
const matmul = (A, B) => [A[0] * B[0] + A[1] * B[2], A[0] * B[1] + A[1] * B[3], A[2] * B[0] + A[3] * B[2], A[2] * B[1] + A[3] * B[3]];
function strassen([a, b, c, d], [e, f, g, h]) { const P = (a + d) * (e + h), Q = (c + d) * e, R = a * (f - h), S = d * (g - e), T = (a + b) * h, U = (c - a) * (e + f), V = (b - d) * (g + h); return { P, Q, R, S, T, U, V, C: [P + S - T + V, R + T, Q + S, P + R - Q + U] }; }
function rod(p, n) { const r = [0], cut = [0], S = []; for (let j = 1; j <= n; j++) { const o = range(j).map(i => p[i] + r[j - i - 1]), b = Math.max(...o); r[j] = b; cut[j] = o.indexOf(b) + 1; S.push({ j, o, r: [...r] }); } const pc = []; for (let k = n; k; k -= cut[k]) pc.push(cut[k]); return { r, cut, S, pc }; }
function knap(wt, val, W) { const n = wt.length, K = range(n + 1).map(() => Array(W + 1).fill(0)), S = []; for (let i = 1; i <= n; i++) for (let w = 0; w <= W; w++) { const ex = K[i - 1][w], inc = wt[i - 1] <= w ? val[i - 1] + K[i - 1][w - wt[i - 1]] : null; K[i][w] = inc === null ? ex : Math.max(ex, inc); S.push({ i, w, ex, inc }); } const pick = [], path = [[n, W]]; let w = W; for (let i = n; i; i--) { if (K[i][w] !== K[i - 1][w]) { pick.unshift(i - 1); w -= wt[i - 1]; } path.push([i - 1, w]); } return { K, S, pick, path, best: K[n][W] }; }
function fracKnap(it, W, by) { const key = { ratio: a => -a.p / a.w, profit: a => -a.p, weight: a => a.w }[by], S = []; let left = W, tot = 0; for (const a of [...it].sort((a, b) => key(a) - key(b))) { const x = Math.min(1, left / a.w); if (x <= 1e-9) break; left -= x * a.w; tot += x * a.p; S.push({ ...a, x }); } return { S, tot, left }; }
function coins(C, A) { const d = [0], use = [0]; for (let a = 1; a <= A; a++) { d[a] = Infinity; for (const c of C) if (c <= a && d[a - c] + 1 < d[a]) { d[a] = d[a - c] + 1; use[a] = c; } } const b = []; if (d[A] < Infinity) for (let a = A; a; a -= use[a]) b.push(use[a]); const g = []; let r = A; for (const c of [...C].sort((x, y) => y - x)) while (r >= c) { g.push(c); r -= c; } return { d, use, best: b, greedy: r ? null : g }; }
function dijkstra(V, E, s) { const d = V.map(() => Infinity), p = V.map(() => -1), done = new Set(), S = []; d[s] = 0; S.push({ d: [...d], done: [], m: `d(${V[s]}) = 0 والباقي ∞.` }); while (true) { let u = -1; V.forEach((_, i) => { if (!done.has(i) && d[i] < Infinity && (u < 0 || d[i] < d[u])) u = i; }); if (u < 0) break; done.add(u); const up = []; for (const [a, b, w] of E) if (a === u && d[a] + w < d[b]) { d[b] = d[a] + w; p[b] = a; up.push(`${V[b]} = ${d[b]}`); } S.push({ d: [...d], p: [...p], done: [...done], u, m: `نثبّت الأقرب: ${V[u]} (${d[u]}). ${up.length ? 'تحسّن: ' + up.join('، ') + '.' : 'لا تحسين.'}` }); } return { d, p, S }; }
function bellman(V, E, s) { let d = V.map((_, i) => i === s ? 0 : Infinity); const p = V.map(() => -1), S = [{ d: [...d], m: 'k = 0: المصدر فقط.' }]; for (let k = 1; k < V.length; k++) { const n = [...d], up = []; for (const [a, b, w] of E) if (d[a] + w < n[b]) { n[b] = d[a] + w; p[b] = a; } n.forEach((x, i) => { if (x < d[i]) up.push(`${V[i]} = ${x}`); }); d = n; S.push({ d: [...d], p: [...p], up: up.length, m: `k = ${k}: مسارات من ${k} أقواس على الأكثر. ${up.length ? 'تحسّن: ' + up.join('، ') + '.' : 'لا تغيير، يمكن التوقف.'}` }); if (!up.length) break; } return { d, p, S }; }
/* master theorem as in the course: T(n) = a T(n/b) + n^k log^p n */
function master(a, b, k, p) { const e = Math.log(a) / Math.log(b), q = Math.abs(e - k) < 1e-9; if (a < 1 || b <= 1) return null; if (q) return p > -1 ? { c: 2, e, k, l: p + 1 } : p === -1 ? { c: 2, e, k, ll: 1 } : { c: 2, e, k, l: 0 }; return e > k ? { c: 1, e, k: e, l: 0 } : { c: 3, e, k, l: Math.max(p, 0) }; }
function hamilton(adj, start = 0) { const n = adj.length, path = [start], seen = new Set(path); let tries = 0; const go = () => { if (path.length === n) return adj[path[n - 1]].includes(start); for (const v of adj[path[path.length - 1]]) if (!seen.has(v)) { tries++; path.push(v); seen.add(v); if (go()) return true; path.pop(); seen.delete(v); } return false; }; const ok = go(); return { ok, path, tries }; }
