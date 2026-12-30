'use strict';
const blob = (r, n, cx, cy, s, c) => range(n).map(() => ({ x: clamp(cx + gauss(r) * s, .2, 9.8), y: clamp(cy + gauss(r) * s, .2, 9.8), c }));
const mark = (p, q, r = 5) => p.dot(q.x, q.y, q.c ? T.b : T.a, r, q.c ? 's' : 'o');
const field = v => v === null ? null : v > .5 ? al(T.b, .16) : al(T.a, .16);

/* ---------- home: balls rolling down an error landscape ---------- */
SIM.hero = host => {
  host.innerHTML = '<div class="stage" dir="ltr"></div><div class="side"></div>'; const stage = host.children[0], side = host.children[1];
  const f = (x, z) => .055 * (x * x + z * z) - 1.7 * Math.exp(-((x - 2) ** 2 + (z - 1) ** 2) / 2.2) - 1.0 * Math.exp(-((x + 2.1) ** 2 + (z + 1.6) ** 2) / 1.5) + 1.0 * Math.exp(-((x + .2) ** 2 + (z - 3) ** 2) / 2) + .7 * Math.exp(-((x + 1) ** 2 + (z - .6) ** 2) / .9) + 1.5;
  const v = new View3(stage, { cam: [13, .5, .92], look: [0, .9, 0], spin: .1, h: .72, max: 540, alt: 'تضاريس الخطأ وكرات تنزل نحو القاع' });
  let lr = .12; const balls = [];
  side.innerHTML = `<label for="hero-lr">معدل التعلم (learning rate) <output dir="ltr">0.12</output></label><input dir="ltr" id="hero-lr" type="range" min="0.02" max="1.6" step="0.02" value="0.12"><button type="button" id="hero-drop">ألقِ كرة جديدة</button><p id="hero-msg" aria-live="polite"></p>`;
  const msg = $('#hero-msg', side), inp = $('input', side); inp.oninput = () => { lr = +inp.value; $('output', side).textContent = fx(lr); balls.forEach(b => { b.done = false; b.n = 0; }); kick(); };
  if (v.ok) {
    const s = v.surface(4, 56, h => mix(mix('rgb(10,38,150)', 'rgb(86,125,255)', clamp(h / 1.6, 0, 1)), 'rgb(235,240,255)', clamp((h - 1.3) / 1.6, 0, 1)), 1, '#ffffff'); s.put(f);
    const lab = v.label('أدنى خطأ', [1.93, f(1.93, .95) + .1, .95], 'inv'); lab.pos = [1.93, f(1.93, .95) - .28, .95];
    v.tick = dt => { let live = false; for (const b of balls) { if (b.done) continue; live = true; b.t += dt; if (b.t < .07) continue; b.t = 0; const e = 1e-3, gx = (f(b.x + e, b.z) - f(b.x - e, b.z)) / (2 * e), gz = (f(b.x, b.z + e) - f(b.x, b.z - e)) / (2 * e); b.x = clamp(b.x - lr * gx, -4, 4); b.z = clamp(b.z - lr * gz, -4, 4); b.n++; const y = f(b.x, b.z) + .13; b.m.position.set(b.x, y, b.z); b.tr.push([b.x, y - .08, b.z]); if (b.tr.length > 200) b.tr.shift(); b.l.put(b.tr); if (Math.hypot(gx, gz) < .02 || b.n > 260) { b.done = true; say(b); } } return live; };
  }
  const say = b => { const g = Math.hypot(b.x - 1.9, b.z - .95) < .5; msg.textContent = b.n > 260 ? 'الخطوة كبيرة: الكرة تقفز فوق القاع ولا تستقر.' : g ? `وصلت إلى أدنى خطأ بعد ${b.n} خطوة.` : `توقفت في قاع محلي (local minimum) بعد ${b.n} خطوة. نقطة البداية مهمة.`; };
  const add = (x, z) => { if (!v.ok) return; if (balls.length > 5) { const o = balls.shift(); v.S.remove(o.m, o.l); } const y = f(x, z) + .13; balls.push({ x, z, t: 0, n: 0, tr: [[x, y, z]], m: v.ball(x, y, z, '#ff7a45', .14), l: v.path([[x, y, z]], '#ffb596') }); kick(); };
  add(-.6, 3.4); add(-3.6, -3.4); add(3.7, -2.8);
  $('button', side).onclick = () => { msg.textContent = ''; add(-3.8 + Math.random() * 7.6, -3.8 + Math.random() * 7.6); };
};

/* ================= chapter 1 ================= */
SIM.rules = host => {
  const u = ui(host), r = rng(11), P = [...blob(r, 32, 3.2, 3.6, 1.35, 0), ...blob(r, 28, 6.6, 6.3, 1.4, 1)];
  let th = 160, d = 2, it = 0; const A = () => th * Math.PI / 180, W = () => [Math.cos(A()), Math.sin(A())], sc = p => { const w = W(); return w[0] * (p.x - 5) + w[1] * (p.y - 5) - d; };
  let w = [0, 0], b = 0, k = 1;
  const p = new Plot(u.stage, { xl: 'عدد الروابط', yl: 'كلمات دعائية', alt: 'رسائل عادية ومزعجة وخط يفصل بينها', under: p => p.heat(th + ',' + d, (x, y) => sc({ x, y }) > 0 ? 1 : 0, field), paint: p => { P.forEach(q => { mark(p, q); if ((sc(q) > 0 ? 1 : 0) !== q.c) p.dot(q.x, q.y, T.ink, 9, 'o', 'hollow'); }); const v = W(); p.hyper(v, -5 * v[0] - 5 * v[1] - d, T.ink, 2.5); p.tag('عادية', 1.2, 1, T.a); p.tag('Spam', 9, 9.3, T.b); } });
  const R1 = u.range('زاوية الخط', -45, 225, 1, th, v => { th = v; tk.stop(); up(); }, v => v + '°'), R2 = u.range('إزاحة الخط', -5, 5, .1, d, v => { d = v; tk.stop(); up(); }, v => fx(v, 1));
  const tk = ticker(host, 40, () => {
    for (let s = 0; s < 6; s++) { let g = [0, 0, 0]; P.forEach(q => { const e = sigm(w[0] * (q.x - 5) + w[1] * (q.y - 5) + b) - q.c; g[0] += e * (q.x - 5); g[1] += e * (q.y - 5); g[2] += e; }); w = w.map((v, i) => v - .06 * g[i] / P.length); b -= .06 * g[2] / P.length; it++; }
    const n = Math.hypot(...w); let a = Math.atan2(w[1], w[0]) * 180 / Math.PI; if (a < -45) a += 360; th = a; d = clamp(-b / n, -5, 5); R1.set(th); R2.set(d); up(); return it < 1500;
  });
  u.btns([['دع الآلة تتعلم', () => { const v = W(); w = v.map(x => x * .6); b = -d * .6; it = 0; tk.start(); }, 1], ['أفسد الخط', () => { tk.stop(); th = 160; d = 2; it = 0; R1.set(th); R2.set(d); up(); }]]);
  const st = u.stats(); const up = () => { const e1 = P.filter(q => q.c && sc(q) <= 0).length, e0 = P.filter(q => !q.c && sc(q) > 0).length; st([['الدقة (P)', num((1 - (e1 + e0) / P.length) * 100, 1) + '%', 'big'], ['Spam مرّ إليك', e1], ['رسائل عادية حُجبت', e0], ['خطوات التدريب', it]]); p.render(); }; up();
};

SIM.types = host => {
  const Q = [['تقدير سعر شقة من مساحتها وموقعها', 'r', 'المخرج رقم مستمر، والأسعار السابقة معروفة.'], ['هل هذه الرسالة Spam أم لا؟', 'c', 'المخرج فئة، والأمثلة مصنّفة مسبقًا.'], ['تقسيم زبائن متجر إلى مجموعات دون معرفة المجموعات مسبقًا', 'u', 'لا توجد labels: نبحث عن بنية مخفية.'], ['روبوت يتعلم المشي بالمحاولة والمكافأة', 'l', 'Agent يتفاعل مع Environment ويتلقى Reward.'], ['تشخيص ورم: حميد أو خبيث', 'c', 'فئتان معروفتان: Binary classification.'], ['«من يشتري A يشتري B غالبًا»', 'u', 'Association rules، وهي مهمة Unsupervised.'], ['توقّع حرارة الغد بالدرجات', 'r', 'رقم مستمر، إذن Regression.'], ['برنامج يلعب الشطرنج ضد نفسه ليتحسن', 'l', 'يتعلم Policy تعظّم المكافأة.']];
  const O = [['c', 'Classification'], ['r', 'Regression'], ['u', 'Unsupervised'], ['l', 'Reinforcement']];
  host.classList.add('plain'); host.innerHTML = '<ol class="sort">' + Q.map(([t], i) => `<li data-i="${i}"><p>${t}</p><div class="seg" dir="ltr">${O.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('')}</div><small aria-live="polite"></small></li>`).join('') + '</ol>';
  host.onclick = e => { const b = e.target.closest('button'); if (!b) return; const li = b.closest('li'), q = Q[li.dataset.i], ok = b.dataset.k === q[1]; $$('button', li).forEach(x => x.className = ''); b.className = ok ? 'ok' : 'no'; $('small', li).textContent = ok ? 'صحيح. ' + q[2] : 'ليس هذا. فكّر: هل توجد labels؟ وهل المخرج رقم أم فئة؟'; };
};

SIM.rl = host => {
  const u = ui(host), N = 5, r = rng(5), hole = new Set(['1,1', '3,1', '1,3', '3,3', '4,2']), goal = '4,4', M = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let Q, ep, eps = .2, s, steps, lastR, tot; const key = (a, b) => a + ',' + b;
  const reset = () => { Q = {}; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) Q[key(i, j)] = [0, 0, 0, 0]; ep = 0; s = [0, 0]; steps = 0; lastR = null; tot = 0; }; reset();
  const v = new View3(u.stage, { cam: [11, .6, .82], look: [0, .1, 0], spin: 0, alt: 'لوحة 5×5 يتعلم فيها الروبوت طريقه' }), px = i => (i - 2) * 1.15; const tiles = {}, arrows = {}; let bot, botT = [px(0), .5, px(0)], anim = false, t = 0;
  const V = k => k === goal ? 10 : hole.has(k) ? -10 : Math.max(...Q[k]), H = k => k === goal ? 1.5 : hole.has(k) ? .08 : .18 + Math.max(0, V(k)) * .13;
  if (v.ok) {
    for (const k in Q) { const [i, j] = k.split(',').map(Number), m = v.box(1.05, 1, 1.05, hole.has(k) ? 'b' : k === goal ? 'c' : 'a'); m.position.set(px(i), 0, px(j)); tiles[k] = m; if (k !== goal && !hole.has(k)) { const c = v.mesh(new THREE.ConeGeometry(.14, .42, 12), '#ffffff'); arrows[k] = c; } }
    v.label('الهدف +10', () => [px(4), H(goal) + .5, px(4)]); v.label('حفرة −10', () => [px(3), .5, px(3)]); v.label('البداية', () => [px(0) - .9, .3, px(0) - .4]);
    bot = v.box(.46, .46, .46, 'ink');
  }
  const draw = () => { if (!v.ok) return; for (const k in tiles) { const h = H(k), m = tiles[k]; m.scale.y = h; m.position.y = h / 2; const c = arrows[k]; if (c) { const q = Q[k], b = q.indexOf(Math.max(...q)), on = q.some(x => x > .01); c.visible = on; const [i, j] = k.split(',').map(Number); c.position.set(px(i), h + .08, px(j)); c.rotation.set(0, 0, 0); if (b < 2) c.rotation.z = b ? Math.PI / 2 : -Math.PI / 2; else c.rotation.x = b === 2 ? Math.PI / 2 : -Math.PI / 2; } } v.dirty = true; kick(); };
  /* one Q-learning step */
  const step = greedy => { const k = key(...s), q = Q[k], mx = Math.max(...q), best = [0, 1, 2, 3].filter(i => q[i] === mx); const a = !greedy && r() < eps ? Math.floor(r() * 4) : best[Math.floor(r() * best.length)]; const n = [clamp(s[0] + M[a][0], 0, N - 1), clamp(s[1] + M[a][1], 0, N - 1)], nk = key(...n), end = nk === goal || hole.has(nk), R = nk === goal ? 10 : hole.has(nk) ? -10 : -.1; q[a] += .5 * (R + (end ? 0 : .9 * Math.max(...Q[nk])) - q[a]); s = n; steps++; tot += R; if (end || steps > 60) { ep++; lastR = tot; tot = 0; steps = 0; return true; } return false; };
  const st = u.stats(), show = () => st([['حلقات التدريب', ep, 'big'], ['مكافأة آخر حلقة', lastR === null ? '—' : num(lastR, 1)], ['قيمة خانة البداية', num(Math.max(...Q['0,0']), 2)]]);
  if (v.ok) v.tick = dt => { bot.position.lerp(new THREE.Vector3(...botT), Math.min(1, dt * 12)); if (anim) { t += dt; if (t > .2) { t = 0; const end = step(anim === 'g'); const h = H(key(...s)) + .3; botT = [px(s[0]), h, px(s[1])]; draw(); show(); if (end) { if (anim === 'g') anim = false; t = -.5; s = [0, 0]; } } return true; } return bot.position.distanceTo(new THREE.Vector3(...botT)) > .01; };
  const fast = n => { anim = false; s = [0, 0]; steps = 0; tot = 0; for (let i = 0; i < n; i++) { while (!step()); s = [0, 0]; } botT = [px(0), H('0,0') + .3, px(0)]; draw(); show(); };
  u.range('الاستكشاف ε (نسبة الحركات العشوائية)', 0, 1, .05, eps, x => { eps = x; }, x => fx(x));
  u.btns([['شاهد التعلم خطوة بخطوة', () => { anim = anim === 'l' ? false : 'l'; kick(); }, 1], ['درّب 100 حلقة', () => fast(100)], ['العب بأفضل سياسة', () => { s = [0, 0]; steps = 0; tot = 0; anim = 'g'; kick(); }], ['امسح الذاكرة', () => { anim = false; reset(); botT = [px(0), .5, px(0)]; draw(); show(); }]]);
  draw(); show();
};

/* ================= chapter 2 ================= */
SIM.median = host => {
  const u = ui(host); let o = 200; const K = () => [20, 25, 30, o], med = () => 27.5;
  const p = new Plot(u.stage, { x: [0, 260], y: [0, 3], h: .38, min: 210, noY: 1, xl: 'القيمة', alt: 'مقارنة المتوسط بالوسيط', paint: p => { const m = mean(K()); p.line([[m, 0], [m, 2.45]], T.b, 3); p.line([[med(), 0], [med(), 1.85]], T.a, 3); K().forEach((x, i) => p.dot(x, .35, i === 3 ? T.b : T.ink, 8, i === 3 ? 'd' : 'o')); p.tag('mean = ' + fx(m), m, 2.65, T.b, 40); p.tag('median = ' + fx(med(), 1), med(), 2.05, T.a, 50); } });
  const st = u.stats(), up = () => { const m = mean(K()); st([['نعوّض ? بالمتوسط', num(m)], ['نعوّض ? بالوسيط', num(27.5, 1), 'big']]); p.render(); };
  const R = u.range('القيمة الأخيرة في 20، 25، ?، 30، x', 30, 250, 1, o, v => { o = v; up(); }); p.drag({ pts: () => [1], at: () => [o, .35], move: (_, x) => { o = Math.round(clamp(x, 30, 250)); R.set(o); up(); } }); up();
};

SIM.scale = host => {
  const u = ui(host), r = rng(23), P = range(46).map(() => { const x = 20 + r() * 40, y = 30 + r() * 70; return { x, y, c: x + gauss(r) * 3 > 40 ? 1 : 0 }; }); let q = { x: 29, y: 62 }, mode = 'raw', k = 5;
  const S = { raw: (v) => v }, st_ = a => { const s = [...a].sort((x, y) => x - y), m = mean(a), g = t => { const i = t * (s.length - 1), f = Math.floor(i); return lerp(s[f], s[Math.min(f + 1, s.length - 1)], i - f); }; return { min: s[0], max: s[s.length - 1], m, sd: Math.sqrt(mean(a.map(v => (v - m) ** 2))), med: g(.5), iqr: g(.75) - g(.25) }; };
  const X = st_(P.map(p => p.x)), Y = st_(P.map(p => p.y * 1000)), F = { raw: (v) => v, mm: (v, s) => (v - s.min) / (s.max - s.min), z: (v, s) => (v - s.m) / s.sd, rb: (v, s) => (v - s.med) / s.iqr }, conv = p => ({ x: F[mode](p.x, X), y: F[mode](p.y * 1000, Y), c: p.c, o: p });
  const p = new Plot(u.stage, { x: [18, 62], y: [25, 105], xl: 'العمر', yl: 'الدخل (ألف دج)', alt: 'جيران النقطة قبل وبعد التحجيم', paint: p => { const n = knn(P.map(conv), conv(q), k).d.slice(0, k); n.forEach(e => p.line([[q.x, q.y], [e.p.o.x, e.p.o.y]], T.ink, 1.5)); P.forEach(e => mark(p, e)); n.forEach(e => p.dot(e.p.o.x, e.p.o.y, T.ink, 10, 'o', 'hollow')); p.dot(q.x, q.y, T.ink, 9, 'd'); p.tag('زبون جديد', q.x, q.y, T.ink, 0, -22); p.tag('لا يشتري', 22, 101, T.a, 14); p.tag('يشتري', 59, 101, T.b, -8); } });
  u.seg('التحجيم', [['raw', 'بدون'], ['mm', 'Min-Max'], ['z', 'Z-score'], ['rb', 'Robust']], mode, v => { mode = v; up(); });
  const st = u.stats(), nt = u.note(), up = () => { const R = knn(P.map(conv), conv(q), k), n = R.d.slice(0, k), c = conv(q), dx = sum(n.map(e => (e.p.x - c.x) ** 2)), dy = sum(n.map(e => (e.p.y - c.y) ** 2)), all = P.map(conv), ax = mean(all.map(e => (e.x - c.x) ** 2)), ay = mean(all.map(e => (e.y - c.y) ** 2)), s = ax / (ax + ay) * 100; st([['التوقع', R.c ? 'يشتري' : 'لا يشتري', 'big'], ['وزن العمر في المسافة', num(s, s < 1 ? 4 : 0) + '%'], ['وزن الدخل في المسافة', num(100 - s, s < 1 ? 4 : 0) + '%']]); nt(mode === 'raw' ? 'الجيران على خط أفقي: الدخل يقرر وحده والعمر لا وزن له.' : 'الآن العمر والدخل يساهمان معًا، والجيران قريبون فعلًا.'); p.render(); };
  p.drag({ pts: () => [q], at: a => [a.x, a.y], move: (a, x, y) => { a.x = x; a.y = y; up(); } }); up();
};

SIM.onehot = host => {
  const u = ui(host), v = new View3(u.stage, { cam: [7, .72, 1.12], look: [.9, .8, .9], spin: 0, alt: 'المدن كنقاط في فضاء الترميز' }), S = 2.1, C = [['Algiers', 'a', 'o'], ["M'sila", 'b'], ['Sétif', 'c']]; let mode = 'one';
  const G = { lab: [[0, 0, 0], [1, 0, 0], [2, 0, 0]], one: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], drop: [[0, 0, 0], [1, 0, 0], [0, 0, 1]] }, pos = C.map((_, i) => [...G.one[i]]); let B = [], L = [], D = [], ax, tri, al_;
  const D3 = (a, b) => Math.sqrt(d2(a, b)), W = p => [p[0] * (mode === 'lab' ? S * .62 : S), p[1] * S, p[2] * S];
  if (v.ok) {
    v.floor(2.6, 6).position.set(.8, -.01, .8); ax = v.path([[0, 0, 0], [2.8, 0, 0], [0, 0, 0], [0, 2.8, 0], [0, 0, 0], [0, 0, 2.8]], 'ink', .8, true);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([S, 0, 0, 0, S, 0, 0, 0, S], 3)); g.computeVertexNormals(); tri = v.mesh(g, 'd', { opacity: .22 });
    B = C.map((c, i) => v.ball(0, 0, 0, c[1], .15)); const pr = [[0, 1], [1, 2], [0, 2]]; L = pr.map(([a, b]) => ({ a, b, r: v.rod([0, 0, 0], [1, 1, 1], 'mute', .018), l: v.label('', () => { const A = W(pos[a]), Q = W(pos[b]); return [(A[0] + Q[0]) / 2, (A[1] + Q[1]) / 2 + (mode === 'lab' && b - a === 2 ? .75 : .12), (A[2] + Q[2]) / 2]; }, 'dim') }));
    C.forEach((c, i) => v.label(c[0], () => { const p = W(pos[i]); return [p[0], p[1] - .34, p[2]]; })); al_ = ['x', 'y', 'z'].map((_, i) => v.label('', [i === 0 ? 3 : 0, i === 1 ? 3 : 0, i === 2 ? 3 : 0], 'dim'));
    v.tick = dt => { let m = 0; pos.forEach((p, i) => p.forEach((c, j) => { const t = G[mode][i][j]; m = Math.max(m, Math.abs(t - c)); p[j] = calm ? t : lerp(c, t, Math.min(1, dt * 6)); })); pos.forEach((p, i) => B[i].position.set(...W(p))); L.forEach(e => { e.r.put(W(pos[e.a]), W(pos[e.b])); e.l.set('d = ' + fx(D3(pos[e.a], pos[e.b]))); }); return m > .002; };
  }
  u.seg('طريقة الترميز', [['lab', 'Label'], ['one', 'One-hot'], ['drop', 'drop_first']], mode, k => { mode = k; up(); });
  const nt = u.note(), tb = u.note(), up = () => {
    if (v.ok) { tri.visible = mode === 'one'; const n = { lab: ['City', '', ''], one: ['City_Algiers', "City_M'sila", 'City_Sétif'], drop: ["City_M'sila", '', 'City_Sétif'] }[mode]; al_.forEach((l, i) => l.set(n[i])); v.dirty = true; kick(); }
    nt({ lab: 'المسافة بين الجزائر وسطيف 2، وبينها وبين المسيلة 1. هذا ترتيب مصطنع لا معنى له بين المدن.', one: 'كل مدينتين على المسافة نفسها √2 = 1.41. لا ترتيب بينها. لكن النقاط كلها على المستوى الشفاف x+y+z=1، وهذا هو Dummy variable trap.', drop: 'حذفنا عمودًا: الجزائر أصبحت (0,0) والمعلومة محفوظة كاملة، واختفى الارتباط الخطي التام.' }[mode]);
    const cols = { lab: ['City'], one: ['Algiers', "M'sila", 'Sétif'], drop: ["M'sila", 'Sétif'] }[mode], ix = mode === 'drop' ? [0, 2] : range(cols.length);
    tb(`<table dir="ltr"><tr><th></th>${cols.map(c => `<th>${c}</th>`).join('')}</tr>${C.map((c, i) => `<tr><th>${c[0]}</th>${ix.map(j => `<td>${G[mode][i][j]}</td>`).join('')}</tr>`).join('')}</table>`);
  }; up();
};

SIM.leak = host => {
  const u = ui(host), tr = [12, 15, 18, 20, 21, 23, 25, 28], te = [55, 62]; let all = 'all'; const ms = a => { const m = mean(a); return [m, Math.sqrt(mean(a.map(v => (v - m) ** 2)))]; };
  const p = new Plot(u.stage, { x: [0, 70], y: [0, 3], h: .38, min: 210, noY: 1, xl: 'قيمة الـ feature', alt: 'أثر تسرب بيانات الاختبار على المتوسط', paint: p => { const [m, s] = ms(all === 'all' ? [...tr, ...te] : tr); p.rect(m - s, 0, m + s, 3, al(T.ink, .07)); p.line([[m, 0], [m, 2.4]], T.ink, 2.5); tr.forEach(x => p.dot(x, 1, T.a, 7)); te.forEach(x => p.dot(x, 1, T.b, 7, 's')); p.tag('train', 20, 1.6, T.a); p.tag('test', 58.5, 1.6, T.b); p.tag(`mean = ${fx(m, 1)}`, m, 2.65); } });
  u.seg('أين نستدعي fit؟', [['all', 'على كل البيانات'], ['tr', 'على train فقط']], all, k => { all = k; up(); });
  const st = u.stats(), nt = u.note(), up = () => { const [m, s] = ms(all === 'all' ? [...tr, ...te] : tr); st([['mean', num(m, 2)], ['std', num(s, 2)], ['قيمة الاختبار 62 بعد التحجيم', num((62 - m) / s, 2), 'big']]); nt(all === 'all' ? 'تسرّب: الـ scaler رأى بيانات الاختبار، فبدت القيمة 62 شبه عادية. التقييم سيكون متفائلًا كذبًا.' : 'صحيح: الـ scaler لا يعرف بيانات الاختبار، والقيمة 62 تظهر بعيدة جدًا كما ستكون في الواقع.'); p.render(); }; up();
};

SIM.smote = host => {
  const u = ui(host), r = rng(9), A = blob(r, 90, 4, 4.4, 1.6, 0), B = blob(r, 10, 7.4, 7, .85, 1); let mode = 'o', D = [];
  const p = new Plot(u.stage, { alt: 'فئة كبيرة وفئة صغيرة قبل وبعد الموازنة', paint: p => { if (mode === 's') D.forEach(d => { if (d.f) p.line([[d.f.x, d.f.y], [d.g.x, d.g.y]], al(T.b, .22), 1); }); D.forEach(d => { if (d.n > 1) p.dot(d.x, d.y, al(T.b, .22), 5 + d.n * 1.5, 'o', null); }); D.forEach(d => d.f ? p.dot(d.x, d.y, T.b, 4, 'o', 'hollow') : mark(p, d)); p.tag('Normal', 1.4, 1, T.a); p.tag('Fraud', 8.8, 9, T.b); } });
  u.seg('طريقة الموازنة (على train فقط)', [['o', 'الأصل'], ['u', 'Undersampling'], ['v', 'Oversampling'], ['s', 'SMOTE']], mode, k => { mode = k; up(); });
  const st = u.stats(), nt = u.note(), up = () => {
    const r = rng(4); let n0 = 90, n1 = 10; D = [...A, ...B];
    if (mode === 'u') { D = [...[...A].sort(() => r() - .5).slice(0, 10), ...B]; n0 = 10; } if (mode === 'v') { const c = B.map(b => ({ ...b, n: 1 })); for (let i = 0; i < 80; i++) c[Math.floor(r() * 10)].n++; D = [...A, ...c]; n1 = 90; }
    if (mode === 's') { const S = range(80).map(() => { const f = B[Math.floor(r() * 10)], g = B.filter(b => b !== f).sort((a, b) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y))[Math.floor(r() * 3)], t = r(); return { x: lerp(f.x, g.x, t), y: lerp(f.y, g.y, t), c: 1, f, g }; }); D = [...A, ...S, ...B]; n1 = 90; }
    st([['Normal', n0], ['Fraud', n1], ['دقة نموذج يقول دائمًا «Normal»', num(n0 / (n0 + n1) * 100, 0) + '%', 'big']]);
    nt({ o: 'الدقة 90% والنموذج لم يكشف أي احتيال (Recall = 0). الدقة وحدها خادعة.', u: 'حذفنا 80 نقطة من الأغلبية: سريع، لكننا خسرنا معلومات.', v: 'النقاط نفسها منسوخة (حجم الهالة = عدد النسخ): لا نخسر شيئًا، لكن الخطر هو Overfitting.', s: 'النقاط المفرغة اصطناعية: كل واحدة تقع على خط بين نقطة وجارتها. أكثر تنوعًا، وقد تكون غير واقعية.' }[mode]); p.render();
  }; up();
};

/* ================= chapter 3 ================= */
SIM.ls = host => {
  const u = ui(host), SETS = { b: { p: [[1, 2], [2, 4], [3, 5], [4, 4]], x: [0, 5.5], y: [0, 7], w0: [-2, 6, .05], w1: [-1.5, 3, .01], s: [4, -.4], xl: 'x', yl: 'y' }, a: { p: [[50, 100], [60, 120], [70, 140], [80, 160], [90, 180]], x: [40, 100], y: [60, 220], w0: [-60, 160, 1], w1: [-1, 4, .01], s: [100, .5], xl: 'المساحة m²', yl: 'السعر' } };
  let S, P, w0, w1; const best = () => { const mx = mean(P.map(p => p[0])), my = mean(P.map(p => p[1])), b = sum(P.map(p => (p[0] - mx) * (p[1] - my))) / (sum(P.map(p => (p[0] - mx) ** 2)) || 1e-9); return [my - b * mx, b]; };
  const p = new Plot(u.stage, { xl: 'x', yl: 'y', alt: 'خط انحدار ومربعات الأخطاء', paint: p => { if (!P) return; const g = p.g; P.forEach(([x, y]) => { const h = w0 + w1 * x, a = p.Y(y), b = p.Y(h), s = Math.abs(a - b), X = p.X(x); g.fillStyle = al(T.b, .2); g.strokeStyle = T.b; g.lineWidth = 1.5; g.fillRect(X, Math.min(a, b), s, s); g.strokeRect(X, Math.min(a, b), s, s); }); p.fn(x => w0 + w1 * x, T.ink, 2.5); P.forEach(([x, y]) => p.dot(x, y, T.a, 8)); } });
  u.seg('البيانات', [['b', 'مثال الدرس 2'], ['a', 'مساحة ← سعر']], 'b', k => load(k));
  const R0 = u.range('w₀ (intercept)', 0, 1, .1, 0, v => { w0 = v; tk.stop(); up(); }, v => fx(v)), R1 = u.range('w₁ (slope)', 0, 1, .1, 0, v => { w1 = v; tk.stop(); up(); }, v => fx(v));
  let goal = null; const tk = ticker(host, 30, () => { w0 = lerp(w0, goal[0], .15); w1 = lerp(w1, goal[1], .15); const done = Math.abs(w0 - goal[0]) + Math.abs(w1 - goal[1]) < 1e-3 * (1 + Math.abs(goal[0])); if (done)[w0, w1] = goal; R0.set(w0); R1.set(w1); up(); return !done; });
  u.btns([['أوجد أفضل خط', () => { goal = best(); tk.start(); }, 1]]);
  const st = u.stats(), up = () => { const e = P.map(([x, y]) => y - w0 - w1 * x), n = P.length, sse = sum(e.map(v => v * v)), my = mean(P.map(p => p[1])), tot = sum(P.map(p => (p[1] - my) ** 2)); st([['SSE (مجموع المساحات)', num(sse, 3), 'big'], ['MSE', num(sse / n, 3)], ['RMSE', num(Math.sqrt(sse / n), 3)], ['MAE', num(mean(e.map(Math.abs)), 3)], ['R²', num(1 - sse / tot, 3)], ['المعادلة', num(`ŷ = ${fx(w0)} ${w1 < 0 ? '−' : '+'} ${fx(Math.abs(w1))}x`)]]); p.render(); };
  const load = k => { tk.stop(); S = SETS[k]; P = S.p.map(q => [...q]); [w0, w1] = S.s; Object.assign(p.o, { x: S.x, y: S.y, xl: S.xl, yl: S.yl }); R0.set(w0, S.w0); R1.set(w1, S.w1); up(); };
  p.drag({ pts: () => P, at: q => q, move: (q, x, y) => { q[0] = x; q[1] = y; up(); } }); load('b');
};

SIM.gd = host => {
  const u = ui(host), X = [1, 2, 3, 4], Y = [2, 4, 5, 4], sd = Math.sqrt(1.25); let mode = 'raw', lr = .05, w, it, path, bad;
  const xs = () => mode === 'raw' ? X : X.map(x => (x - 2.5) / sd), J = (a, b) => mean(xs().map((x, i) => (Y[i] - a - b * x) ** 2)), grad = () => { const x = xs(), e = x.map((v, i) => Y[i] - w[0] - w[1] * v); return [-2 * mean(e), -2 * mean(e.map((v, i) => v * x[i]))]; };
  const Z = { raw: { o: [2, .7], r: [5, 2.2], s: [-2.2, 2.5] }, std: { o: [3.75, .7 * sd], r: [4, 4], s: [.6, 3.9] } }, H = j => 3.4 * Math.log1p(Math.max(0, j - .575) * .8) / Math.log1p(80), S = 3;
  const W = (a, b) => { const z = Z[mode]; return [(a - z.o[0]) / z.r[0] * S, (b - z.o[1]) / z.r[1] * S]; }, U = (x, y) => { const z = Z[mode]; return [z.o[0] + x / S * z.r[0], z.o[1] + y / S * z.r[1]]; };
  const v = new View3(u.sub(), { cam: [11.4, .35, .6], look: [0, .75, 0], spin: 0, h: .6, max: 430, alt: 'سطح دالة الخطأ J وكرة تنزل عليه' }); let sf, ball, ln;
  if (v.ok) { const col = h => mix(T.a, T.panel, clamp(h / 3, 0, .82)); sf = v.surface(S, 48, col, .96); v.retheme = () => sf.redo(); ball = v.ball(0, 0, 0, 'b', .15); ln = v.path([[0, 0, 0]], 'b'); v.label('w₀', [S + .4, 0, 0]); v.label('w₁', [0, 0, S + .4]); v.label('J (الخطأ)', [-S, 3.1, -S]); v.label('القاع', () => [0, -.3, 0]); }
  const q = new Plot(u.sub(), { x: [0, 5], y: [0, 8], h: .36, min: 190, max: 230, xl: 'x', yl: 'الخط الذي يقابل موضع الكرة', alt: 'خط الانحدار الحالي', paint: p => { if (!w) return; p.fn(x => w[0] + w[1] * (mode === 'raw' ? x : (x - 2.5) / sd), T.b, 2.5); X.forEach((x, i) => p.dot(x, Y[i], T.a, 7)); } });
  const put = () => { if (!v.ok) return; const at = a => { const [x, z] = W(...a), cx = clamp(x, -S, S), cz = clamp(z, -S, S); return [cx, H(J(...U(cx, cz))) + .13, cz]; }; ball.position.set(...at(w)); ln.put(path.map(at)); v.dirty = true; kick(); };
  const reset = () => { tk.stop(); w = [...Z[mode].s]; it = 0; path = [[...w]]; bad = false; if (v.ok) sf.put((x, z) => H(J(...U(x, z)))); put(); up(); };
  const step = () => { const g = grad(); w = w.map((a, i) => a - lr * g[i]); it++; path.push([...w]); if (path.length > 400) path.shift(); if (J(...w) > 1e4) { bad = true; } put(); up(); return !(bad || Math.hypot(...grad()) < 2e-3 || it > 3000); };
  const tk = ticker(host, 60, step);
  u.seg('المدخل x', [['raw', 'خام'], ['std', 'بعد Standardization']], mode, k => { mode = k; reset(); });
  u.range('معدل التعلم α', .01, 1.1, .01, lr, x => { lr = x; bad = false; up(); }, x => fx(x));
  const B = u.btns([['شغّل', () => { if (tk.run) tk.stop(); else { if (bad) reset(); tk.start(); } lab(); }, 1], ['خطوة واحدة', () => { tk.stop(); step(); lab(); }], ['من البداية', () => { reset(); lab(); }]]), lab = () => { B[0].textContent = tk.run ? 'أوقف' : 'شغّل'; }; tk.end = () => lab && lab();
  const st = u.stats(), nt = u.note(); function up() { const g = grad(), lim = mode === 'raw' ? .12 : 1; st([['J = MSE', num(J(...w), 3), 'big'], ['الخطوة', it], ['w₀', num(w[0], 3)], ['w₁', num(w[1], 3)], ['∂J/∂w₀', num(g[0], 3)], ['∂J/∂w₁', num(g[1], 3)]]); nt(bad ? 'تباعد (diverge): كل خطوة تقفز أبعد من سابقتها. صغّر α.' : J(...w) - .575 < 1e-3 ? 'وصلنا إلى القاع: MSE = 0.575، وهي قيمة Least squares نفسها.' : lr > lim ? `α أكبر من الحد المستقر هنا (≈ ${lim}).` : 'ارتفاع السطح مرسوم بمقياس لوغاريتمي ليظهر القاع بوضوح.'); q.render(); } reset(); lab();
};

SIM.plane = host => {
  const u = ui(host), r = rng(31), P = range(16).map(() => { const a = 70 + r() * 140, n = 1 + Math.round(r() * 5); return { a, n, y: 40 + 1.1 * a + 18 * n + gauss(r) * 16 }; }); let w = [180, .2, 0];
  const v = new View3(u.stage, { cam: [10.4, .75, .98], look: [0, 1.3, 0], spin: .08, alt: 'مستوى الانحدار بين نقاط المنازل' }), S = 2.6, X = a => (a - 140) / 80 * S, N = n => (n - 3.5) / 3 * S, Y = y => (y - 80) / 90, F = (a, n) => w[0] + w[1] * a + w[2] * n; let sf, rods = [];
  if (v.ok) { v.floor(S, 6); sf = v.surface(S, 10, () => T.a, .45); v.retheme = () => sf.redo(); P.forEach(p => { v.ball(X(p.a), Y(p.y), N(p.n), 'ink', .1); rods.push(v.rod([0, 0, 0], [0, 1, 0], 'b', .025)); }); v.label('المساحة x₁', [0, 0, S + .5]); v.label('الغرف x₂', [S + .5, 0, 0]); v.label('السعر y', [-S, 3.7, -S]); }
  const f = ['w₀', 'w₁ (المساحة)', 'w₂ (الغرف)'], L = [[-60, 260, 1], [-.5, 2.5, .01], [-20, 50, .5]], R = f.map((n, i) => u.range(n, ...L[i], w[i], x => { tk.stop(); w[i] = x; up(); }, x => fx(x, i === 1 ? 2 : 1)));
  const A = P.map(p => [1, p.a, p.n]), G = solve(range(3).map(i => range(3).map(j => sum(A.map(t => t[i] * t[j])))), range(3).map(i => sum(A.map((t, k) => t[i] * P[k].y))));
  const tk = ticker(host, 30, () => { w = w.map((x, i) => lerp(x, G[i], .12)); const d = Math.abs(w[0] - G[0]) < .05; if (d) w = [...G]; R.forEach((q, i) => q.set(w[i])); up(); return !d; });
  u.btns([['طبّق Normal equation', () => tk.start(), 1]]); const st = u.stats();
  const up = () => { if (v.ok) { sf.put((x, z) => Y(F(x / S * 80 + 140, z / S * 3 + 3.5))); P.forEach((p, i) => rods[i].put([X(p.a), Y(p.y), N(p.n)], [X(p.a), Y(F(p.a, p.n)), N(p.n)])); kick(); } const m = mean(P.map(p => p.y)), s = sum(P.map(p => (p.y - F(p.a, p.n)) ** 2)); st([['R²', num(1 - s / sum(P.map(p => (p.y - m) ** 2)), 3), 'big'], ['RMSE', num(Math.sqrt(s / P.length), 1)]]); }; up();
};

SIM.poly = host => {
  const u = ui(host), r = rng(42), F = x => Math.sin(2.6 * x) + .35 * x, mk = n => range(n).map(i => { const x = -1 + 2 * (i + .15 + .7 * r()) / n; return [x, F(x) + gauss(r) * .24]; }), tr = mk(12), te = mk(40); let d = 9, how = 'none', l = -2.5;
  const fit = k => polyfit(tr.map(p => p[0]), tr.map(p => p[1]), k, how, 10 ** l), err = (m, D) => Math.sqrt(mean(D.map(([x, y]) => (y - m.f(x)) ** 2))); let m = fit(d), E;
  const p = new Plot(u.sub(), { x: [-1.02, 1.02], y: [-2.1, 2.1], h: .5, max: 340, xl: 'x', yl: 'y', alt: 'منحنى كثير الحدود على نقاط التدريب', paint: p => { p.fn(F, al(T.ink, .4), 2, [6, 5]); te.forEach(q => p.dot(q[0], q[1], T.b, 3.5, 's', null)); p.fn(m.f, T.a, 3, [], 400); tr.forEach(q => p.dot(q[0], q[1], T.ink, 6)); p.tag('العلاقة الحقيقية', .5, F(.5), T.mute, 0, -22); } });
  const q = new Plot(u.sub(), { x: [0, 9.4], y: [0, 1], h: .3, min: 180, max: 220, xl: 'الدرجة d', yl: 'RMSE', alt: 'خطأ التدريب والاختبار حسب الدرجة', paint: q => { if (!E) return; q.line([[d, 0], [d, 1]], al(T.ink, .35), 1.5); q.line(E.map((e, i) => [i, e[0]]), T.ink, 2.5); q.line(E.map((e, i) => [i, Math.min(e[1], 1.2)]), T.b, 2.5); q.dot(d, E[d][0], T.ink, 5); q.dot(d, Math.min(E[d][1], .98), T.b, 5, 's'); q.tag('train', 1.2, E[1][0], T.ink, 0, 16); q.tag('test', 3, Math.min(E[3][1], .9), T.b, 0, -16); } });
  u.range('درجة كثير الحدود d', 0, 9, 1, d, v => { d = v; up(); }); u.seg('Regularization', [['none', 'بدون'], ['ridge', 'Ridge L2'], ['lasso', 'Lasso L1']], how, k => { how = k; L.el.hidden = k === 'none'; up(); });
  const L = u.range('قوة العقوبة λ', -5, .5, .1, l, v => { l = v; up(); }, v => (10 ** v).toPrecision(2)); L.el.hidden = true; const st = u.stats(), bars = u.note(), nt = u.note();
  const up = () => { m = fit(d); E = range(10).map(k => { const z = fit(k); return [err(z, tr), err(z, te)]; }); const [a, b] = E[d], mx = Math.max(...m.w.map(Math.abs), 1e-9), zero = m.w.filter(w => Math.abs(w) < 1e-6).length; st([['RMSE train', num(a, 3)], ['RMSE test', num(b, 3), 'big'], ['معاملات = 0 تمامًا', num(`${zero} / ${d}`)]]); bars(d ? `<div class="bars" dir="ltr">${m.w.map((w, i) => `<div><span>w${i + 1}</span><i style="width:${Math.abs(w) / mx * 62}%"></i><b>${Math.abs(w) < 1e-6 ? '0' : fx(w, Math.abs(w) > 20 ? 0 : 2)}</b></div>`).join('')}</div>` : ''); nt(d < 2 || (how !== 'none' && l > -.35) ? 'Underfitting: النموذج أبسط من العلاقة، والخطأ مرتفع في train وtest معًا.' : b > a * 2.2 && b > .33 ? 'Overfitting: train ممتاز وtest سيئ. المنحنى حفظ الضجيج.' : 'توازن جيد: خطأ test قريب من مستوى الضجيج (0.24).'); p.render(); q.render(); }; up();
};

/* ================= chapter 4 ================= */
SIM.knn = host => {
  const u = ui(host), r = rng(17), SETS = { big: [...blob(r, 34, 3.7, 4.2, 1.6, 0), ...blob(r, 34, 6.4, 6, 1.6, 1)], ex: [[1, 1, 0], [2, 2, 0], [1, 3, 0], [5, 4, 1], [6, 6, 1], [4, 5, 1]].map(([x, y, c], i) => ({ x, y, c, n: (c ? 'B' : 'A') + (i % 3 + 1) })) }; let set = 'ex', q = { x: 3, y: 3 }, k = 3, M = 'e', wt = 'u'; const P = () => SETS[set];
  const p = new Plot(u.stage, { x: [0, 10], y: [0, 10], h: .66, alt: 'مناطق القرار في KNN وجيران النقطة', under: p => p.heat([set, k, M, wt].join(), (x, y) => knn(P(), { x, y }, k, M, wt === 'd').c, field, 56), paint: p => { const n = knn(P(), q, k, M).d.slice(0, k); n.forEach(e => M === 'm' ? p.line([[q.x, q.y], [e.p.x, q.y], [e.p.x, e.p.y]], T.ink, 1.5) : p.line([[q.x, q.y], [e.p.x, e.p.y]], T.ink, 1.5)); P().forEach(e => { mark(p, e, set === 'ex' ? 7 : 5); if (e.n) p.text(e.n, p.X(e.x) + 17, p.Y(e.y) - 11, T.ink, 'center', 13, 1); }); p.dot(q.x, q.y, T.ink, 9, 'd'); p.tag('Q', q.x, q.y, T.ink, 0, -22); } });
  u.seg('البيانات', [['ex', 'مثال الدرس'], ['big', '68 نقطة']], set, s => { set = s; Object.assign(p.o, s === 'ex' ? { x: [0, 7], y: [0, 7] } : { x: [0, 10], y: [0, 10] }); q = s === 'ex' ? { x: 3, y: 3 } : { x: 5, y: 5 }; if (s === 'ex' && k > 5) { k = 5; R.set(5); } up(); });
  const R = u.range('عدد الجيران k', 1, 41, 2, k, v => { k = v; if (set === 'ex' && k > 5) { k = 5; R.set(5); } up(); });
  u.seg('المسافة', [['e', 'Euclidean'], ['m', 'Manhattan']], M, s => { M = s; up(); }); u.seg('التصويت', [['u', 'متساوٍ'], ['d', 'موزون 1/d']], wt, s => { wt = s; up(); });
  const st = u.stats(), tb = u.note(), up = () => { const R = knn(P(), q, k, M, wt === 'd'); st([['التوقع', R.c ? 'B' : 'A', 'big'], ['أصوات A', num(R.v[0], wt === 'd' ? 2 : 0)], ['أصوات B', num(R.v[1], wt === 'd' ? 2 : 0)]]); tb(set === 'ex' ? `<table dir="ltr"><tr><th>rank</th><th>point</th><th>d(Q,·)</th></tr>${R.d.map((e, i) => `<tr class="${i < k ? 'hi' : ''}"><td>${i + 1}</td><td>${e.p.n}</td><td>${fx(e.d)}</td></tr>`).join('')}</table>` : k <= 3 ? 'k صغير: حدود متعرجة وجزر صغيرة حول النقاط الشاذة (Overfitting).' : k > 31 ? 'k كبير جدًا: الحدود شبه مستقيمة وتتجاهل التفاصيل (Underfitting).' : 'k متوسط: حدود ناعمة.'); p.render(); };
  p.drag({ pts: () => [q], at: a => [a.x, a.y], move: (a, x, y) => { a.x = x; a.y = y; up(); }, tap: (x, y) => { q = { x, y }; up(); } }); up();
};

SIM.nb = host => {
  host.classList.add('plain'); const D0 = [['Sunny', 'Weak', 1], ['Sunny', 'Strong', 0], ['Sunny', 'Weak', 1], ['Sunny', 'Strong', 0], ['Rainy', 'Weak', 1], ['Rainy', 'Strong', 1], ['Rainy', 'Weak', 1], ['Rainy', 'Strong', 0], ['Sunny', 'Weak', 1], ['Rainy', 'Strong', 0]]; let O = 'Sunny', W = 'Strong', z = '0', lap = '0';
  const u = ui(host); u.stage.classList.add('dom'); u.seg('Outlook', [['Sunny', 'Sunny'], ['Rainy', 'Rainy']], O, k => { O = k; up(); }); u.seg('Wind', [['Weak', 'Weak'], ['Strong', 'Strong']], W, k => { W = k; up(); }); u.seg('السطر 6', [['0', 'Rainy, Strong, Yes'], ['1', 'Rainy, Weak, Yes']], z, k => { z = k; up(); }); u.seg('Laplace smoothing', [['0', 'بدون'], ['1', 'مفعّل']], lap, k => { lap = k; up(); }); const nt = u.note();
  const up = () => {
    const D = D0.map((d, i) => i === 5 && z === '1' ? ['Rainy', 'Weak', 1] : d), L = +lap, calc = c => { const S = D.filter(d => d[2] === c), n = S.length, a = S.filter(d => d[0] === O).length, b = S.filter(d => d[1] === W).length; return { n, a, b, s: n / 10 * (a + L) / (n + 2 * L) * (b + L) / (n + 2 * L) }; }, y = calc(1), n = calc(0), t = y.s + n.s, row = (N, c, v) => `<div class="nb"><h4>${N}</h4><div class="eq" dir="ltr"><span>P(${N})<b>${c.n}/10</b></span>×<span>P(${O}|${N})<b>${c.a + L}/${c.n + 2 * L}</b></span>×<span class="${c.b + L ? '' : 'zero'}">P(${W}|${N})<b>${c.b + L}/${c.n + 2 * L}</b></span>=<span>score<b>${c.s.toFixed(4)}</b></span></div><div class="meter" dir="ltr"><i class="${v}" style="width:${t ? c.s / t * 100 : 0}%"></i><b>${fx(t ? c.s / t * 100 : 0, 1)}%</b></div></div>`;
    u.stage.innerHTML = `<table dir="ltr" class="ten"><tr><th>#</th><th>Outlook</th><th>Wind</th><th>Play</th></tr>${D.map((d, i) => `<tr><td>${i + 1}</td><td class="${d[0] === O ? 'hi' : ''}">${d[0]}</td><td class="${d[1] === W ? 'hi' : ''}">${d[1]}</td><td><b class="${d[2] ? 'ca' : 'cb'}">${d[2] ? 'Yes' : 'No'}</b></td></tr>`).join('')}</table><div>${row('Yes', y, 'a')}${row('No', n, 'b')}</div>`;
    nt(`<b class="verdict">التوقع: <bdi>${y.s > n.s ? 'Yes' : 'No'}</bdi></b> ` + (y.b + L === 0 || n.b + L === 0 ? 'احتمال واحد يساوي 0 ألغى الجداء كله. هذه هي Zero-frequency problem. فعّل Laplace.' : L ? 'أضفنا 1 لكل عدّ، وV = 2 للمقام، فلم يعد هناك احتمال معدوم.' : 'نقارن الجداءين فقط: P(X) نفسها للفئتين فنهملها.'));
  }; up();
};

SIM.sig = host => {
  const u = ui(host), D = [[.4, 0], [.9, 0], [1.3, 0], [1.7, 1], [2.1, 0], [2.4, 1], [2.9, 1], [3.6, 1], [4.4, 1], [5.2, 1]]; let w = 1.5, b = -3, t = .5, x = 3; const P = x => sigm(w * x + b);
  const p = new Plot(u.stage, { x: [0, 6], y: [-.08, 1.08], xl: 'ساعات المراجعة x', yl: 'احتمال النجاح p', alt: 'منحنى sigmoid وعتبة القرار', paint: p => { const cut = Math.abs(w) > 1e-6 ? (Math.log(t / (1 - t)) - b) / w : NaN; if (Number.isFinite(cut)) { const [l, r] = w > 0 ? [cut, 6] : [0, cut]; p.rect(clamp(l, 0, 6), -.08, clamp(r, 0, 6), 1.08, al(T.a, .1)); p.line([[cut, -.08], [cut, 1.08]], T.ink, 1.5, [5, 4]); p.tag('الحد x = ' + fx(cut), cut, .06, T.ink, 0, 0); } p.line([[0, t], [6, t]], T.mute, 1.5, [5, 4]); p.fn(P, T.a, 3); D.forEach(([h, c]) => p.dot(h, c, c ? T.a : T.b, 6, c ? 'o' : 's')); p.line([[x, -.08], [x, P(x)], [0, P(x)]], T.ink, 1.5); p.dot(x, P(x), T.ink, 8, 'd'); p.tag('p = ' + fx(P(x), 3), x, P(x), T.ink, 44, 16); } });
  const R = [u.range('x (ساعات)', 0, 6, .1, x, v => { x = v; up(); }, v => fx(v, 1)), u.range('الوزن w', -3, 4, .1, w, v => { w = v; up(); }, v => fx(v, 1)), u.range('الانحياز b', -9, 5, .1, b, v => { b = v; up(); }, v => fx(v, 1)), u.range('العتبة threshold', .05, .95, .05, t, v => { t = v; up(); }, v => fx(v))];
  u.btns([['تدريب بـ Gradient descent', () => { for (let i = 0; i < 4000; i++) { const e = D.map(([h, c]) => P(h) - c); w -= .3 * mean(e.map((v, i) => v * D[i][0])); b -= .3 * mean(e); } R[1].set(w); R[2].set(b); up(); }, 1], ['مثال الدرس', () => { w = 1.5; b = -3; x = 3; t = .5; R[0].set(3); R[1].set(w); R[2].set(b); R[3].set(t); up(); }]]);
  const st = u.stats(), up = () => { const z = w * x + b, q = P(x), L = -mean(D.map(([h, c]) => Math.log(clamp(c ? P(h) : 1 - P(h), 1e-9, 1)))); st([['ŷ', q >= t ? '1 (ناجح)' : '0 (راسب)', 'big'], ['z = w·x + b', num(z)], ['p = σ(z)', num(q, 3)], ['odds = p/(1−p)', num(q / (1 - q))], ['log-loss', num(L, 3)]]); p.render(); };
  p.drag({ pts: () => [1], at: () => [x, P(x)], move: (_, h) => { x = h; R[0].set(x); up(); }, tap: h => { x = h; R[0].set(x); up(); } }); up();
};

SIM.svm = host => {
  const u = ui(host), mk = s => { const r = rng(s ? 3 : 8), d = s ? .85 : 1.35; return [...blob(r, 12, 3.1, 3.6, d, 0), ...blob(r, 12, 6.8, 6.5, d, 1)]; }; let P = mk(1), C = 1, m; const F = q => m.w[0] * q.x + m.w[1] * q.y + m.b;
  const p = new Plot(u.stage, { h: .66, alt: 'هامش SVM ونقاط الدعم', under: p => m && p.heat(m.w.concat(m.b).join(), (x, y) => { const f = F({ x, y }); return Math.abs(f) < 1 ? null : +(f > 0); }, field), paint: p => { if (!m) return; p.hyper(m.w, m.b, T.ink, 3); p.hyper(m.w, m.b, T.ink, 1.5, [6, 5], 1); p.hyper(m.w, m.b, T.ink, 1.5, [6, 5], -1); P.forEach((q, i) => { mark(p, q, 6); if (m.a[i] > 1e-5) p.dot(q.x, q.y, T.ink, 11, 'o', 'hollow'); }); } });
  u.seg('البيانات', [['1', 'قابلة للفصل'], ['0', 'متداخلة']], '1', k => { P = mk(+k); up(); }); u.range('C (ثمن المخالفة)', -2, 3, .1, 0, v => { C = 10 ** v; up(); }, v => (10 ** v).toPrecision(2));
  const st = u.stats(), nt = u.note(), up = () => { m = svm(P, C); const xi = P.map(q => Math.max(0, 1 - (q.c ? 1 : -1) * F(q))); st([['عرض الهامش ' + num('2/‖w‖'), num(2 / Math.hypot(...m.w)), 'big'], ['Support vectors', m.a.filter(a => a > 1e-5).length], ['داخل الهامش ' + num('(0 &lt; ξ ≤ 1)'), xi.filter(v => v > .01 && v <= 1).length], ['مصنّفة خطأ ' + num('(ξ > 1)'), xi.filter(v => v > 1).length]]); nt(C < .1 ? 'C صغير: هامش عريض يتسامح مع المخالفات.' : C > 50 ? 'C كبير: كل مخالفة مكلفة، فيضيق الهامش ويقترب من Hard margin.' : 'النقاط المحاطة بدائرة هي support vectors: هي وحدها تحدد الخط.'); p.render(); };
  p.drag({ pts: () => P, at: q => [q.x, q.y], move: (q, x, y) => { q.x = x; q.y = y; up(); } }); up();
};

SIM.kernel = host => {
  const u = ui(host), v = new View3(u.stage, { cam: [9.5, .6, 1.0], look: [0, 1.1, 0], spin: .1, alt: 'رفع البيانات إلى البعد الثالث' }), r = rng(6); let set = 'ring', t = 0, goal = 0, B = [], pl, rg, zl;
  const S = { ring: { P: [...range(45).map(() => { const a = r() * 6.283, d = Math.sqrt(r()) * 1.15; return [d * Math.cos(a), d * Math.sin(a), 0]; }), ...range(60).map(() => { const a = r() * 6.283, d = 1.9 + r() * .7; return [d * Math.cos(a), d * Math.sin(a), 1]; })], f: (x, y) => (x * x + y * y) * .5, h: 1.15, off: 0 }, xor: { P: range(100).map(() => { let x, y; do { x = -2.4 + r() * 4.8; y = -2.4 + r() * 4.8; } while (Math.abs(x) < .3 || Math.abs(y) < .3); return [x, y, x * y > 0 ? 1 : 0]; }), f: (x, y) => x * y * .42 + 1.5, h: 1.5, off: 1.5 } };
  const build = () => { B.forEach(b => v.S.remove(b)); B = S[set].P.map(p => p[2] ? Object.assign(v.box(.2, .2, .2, 'b'), { p }) : Object.assign(v.ball(0, 0, 0, 'a', .12), { p })); rg.put(set === 'ring' ? range(65).map(i => [1.517 * Math.cos(i / 64 * 6.2832), .01, 1.517 * Math.sin(i / 64 * 6.2832)]) : [[-2.6, .01, 0], [2.6, .01, 0], [0, .01, 0], [0, .01, -2.6], [0, .01, 2.6]]); };
  if (v.ok) { v.floor(2.7, 6); pl = v.mesh(new THREE.PlaneGeometry(5.4, 5.4), 'c', { opacity: .4 }); pl.rotation.x = -Math.PI / 2; rg = v.path([[0, 0, 0]], 'ink'); v.label('x₁', [3, 0, 0]); v.label('x₂', [0, 0, 3]); zl = v.label('', [-2.7, 3, -2.7]); const pt = v.label('مستوٍ يفصل الفئتين', () => [2.2, S[set].h + .15, 2.2]); build(); v.tick = dt => { const m = Math.abs(goal - t) > .002; t = calm ? goal : m ? t + clamp(goal - t, -dt * .8, dt * .8) : goal; const s = S[set]; B.forEach(b => { const [x, y] = b.p; b.position.set(x, lerp(.1, s.f(x, y) + .1, t), y); }); pl.position.y = s.h + .1; pl.visible = rg.visible = pt.show = t > .97; if (Math.abs(R.v - t) > .005 && m) R.set(t); return m; }; }
  u.seg('البيانات', [['ring', 'دائرة داخل دائرة'], ['xor', 'XOR']], set, k => { set = k; t = goal = 0; R.set(0); if (v.ok) build(); up(); kick(); }); const R = u.range('الرفع إلى البعد الثالث', 0, 1, .01, 0, x => { t = goal = x; if (v.ok) v.dirty = true; kick(); up(); }, x => Math.round(x * 100) + '%');
  const B2 = u.btns([['ارفع البيانات', () => { goal = goal > .5 ? 0 : 1; kick(); up(); }, 1]]), nt = u.note(), up = () => { B2[0].textContent = goal > .5 ? 'أعدها إلى المستوى' : 'ارفع البيانات'; if (zl) zl.set(set === 'ring' ? 'x₃ = x₁² + x₂²' : 'x₃ = x₁ · x₂'); nt(goal > .5 ? 'فصلنا الفئتين بمستوٍ. الخط على الأرض هو أثر هذا المستوى في الفضاء الأصلي: حدّ غير خطي.' : 'انظر من الأعلى: لا يوجد خط مستقيم يفصل الأزرق عن البرتقالي.'); }; up();
};

SIM.tree = host => {
  const u = ui(host), r = rng(12), moon = n => range(n).map(i => { const a = r() * Math.PI, c = i % 2; return { x: clamp((c ? 1 - Math.cos(a) : Math.cos(a)) * 2.6 + 3.7 + gauss(r) * .75, .1, 9.9), y: clamp((c ? .45 - Math.sin(a) : Math.sin(a)) * 3 + 4.3 + gauss(r) * .75, .1, 9.9), c }; }), A = moon(90), B = moon(300); let d = 3, N, sel = null;
  const nodes = () => { const o = []; let leaf = 0; const go = (n, x0, x1, y0, y1) => { n.box = [x0, x1, y0, y1]; if (n.L) { n.k === 'x' ? (go(n.L, x0, n.t, y0, y1), go(n.R, n.t, x1, y0, y1)) : (go(n.L, x0, x1, y0, n.t), go(n.R, x0, x1, n.t, y1)); n.px = (n.L.px + n.R.px) / 2; } else n.px = leaf++; o.push(n); }; go(N, 0, 10, 0, 10); o.forEach(n => { n.X = leaf > 1 ? .3 + n.px / (leaf - 1) * 9.4 : 5; }); return o; }; let all = [];
  const p = new Plot(u.sub(), { h: .5, max: 340, xl: 'x₁', yl: 'x₂', alt: 'تقسيم الشجرة للفضاء إلى مستطيلات', under: p => N && p.heat('t' + d, (x, y) => treeAt(N, { x, y }), field, 110), paint: p => { A.forEach(q => mark(p, q, 4.5)); if (sel) p.rect(sel.box[0], sel.box[2], sel.box[1], sel.box[3], null, T.ink); } });
  const q = new Plot(u.sub(), { axes: false, h: .34, min: 190, max: 250, pad: [16, 10, 12, 10], alt: 'مخطط الشجرة. المس عقدة لترى منطقتها', paint: q => { const D = Math.max(1, ...all.map(n => n.lv)), Y = n => 9.4 - n.lv / D * 8.8; all.forEach(n => { if (n.L) for (const c of [n.L, n.R]) q.line([[n.X, Y(n)], [c.X, Y(c)]], T.mute, 1.5); }); all.forEach(n => { n.Y = Y(n); q.dot(n.X, n.Y, n.c ? T.b : T.a, 4 + 9 * Math.sqrt(n.n / A.length), n.c ? 's' : 'o', n === sel ? T.ink : T.panel); }); } });
  const pick = (x, y) => { if (x === null) return; let b = null, m = 1e9; all.forEach(n => { const e = Math.hypot(q.X(n.X) - q.X(x), q.Y(n.Y) - q.Y(y)); if (e < m) { m = e; b = n; } }); if (b && m < 30) { sel = b; info(); p.render(); q.render(); } }; q.drag({ tap: pick, hover: pick });
  u.range('max_depth', 1, 10, 1, d, v => { d = v; up(); }); const st = u.stats(), nt = u.note(), info = () => { const n = sel; nt(`<b>${n.L ? (n.lv ? 'عقدة قرار' : 'الجذر (root)') : 'ورقة (leaf)'}</b> ${n.L ? num(`${n.k === 'x' ? 'x₁' : 'x₂'} ≤ ${fx(n.t)} ؟`) : 'القرار: ' + (n.c ? 'برتقالي' : 'أزرق')}<br>${num(`samples = ${n.n}, Gini = ${fx(n.g, 3)}`)}${n.L ? '<br>' + num(`weighted Gini after split = ${fx(n.split, 3)}`) : ''}`); };
  const up = () => { N = grow(A, d); all = nodes(); sel = N; const a = acc(A, x => treeAt(N, x)), b = acc(B, x => treeAt(N, x)); st([['دقة test', num(b * 100, 1) + '%', 'big'], ['دقة train', num(a * 100, 1) + '%'], ['عدد الأوراق', all.filter(n => !n.L).length]]); info(); p.render(); q.render(); }; up();
};

SIM.imp = host => {
  const u = ui(host); let v = [5, 0, 0, 5]; const p = new Plot(u.stage, { x: [0, 1], y: [0, 1.08], h: .5, xl: 'نسبة Pass في العقدة', alt: 'منحنيا Entropy وGini', paint: p => { p.fn(x => entropy(x, 1 - x), T.a, 3); p.fn(x => gini(x, 1 - x), T.b, 3); p.tag('Entropy', .2, entropy(.2, .8), T.a, -34, -6); p.tag('Gini', .2, gini(.2, .8), T.b, 24, 14); [['الأب', v[0] + v[2], v[1] + v[3], 'd'], ['يسار', v[0], v[1], 'o'], ['يمين', v[2], v[3], 's']].forEach(([n, a, b, k], i) => { if (a + b) { const x = a / (a + b), h = entropy(a, b); p.dot(x, h, T.ink, 8, k); p.tag(n, x, h, T.ink, i === 1 ? -30 : 30, i ? -20 : 20); } }); } });
  const R = ['يسار: Pass', 'يسار: Fail', 'يمين: Pass', 'يمين: Fail'].map((n, i) => u.range(n, 0, 10, 1, v[i], x => { v[i] = x; up(); })), set = a => { v = a; R.forEach((r, i) => r.set(a[i])); up(); };
  u.btns([['Attendance', () => set([5, 0, 0, 5]), 1], ['Assignments', () => set([3, 3, 2, 2])]]); const st = u.stats(), up = () => { const [a, b, c, d] = v, L = a + b, Q = c + d, n = L + Q || 1, H = entropy(a + c, b + d), w = (L * entropy(a, b) + Q * entropy(c, d)) / n; st([['Information Gain', num(H - w, 3), 'big'], ['Entropy الأب', num(H, 3)], ['Entropy الأبناء (موزونة)', num(w, 3)], ['Gini الأبناء (موزون)', num((L * gini(a, b) + Q * gini(c, d)) / n, 3)]]); p.render(); }; up();
};

SIM.perc = host => {
  const u = ui(host), X = [[0, 0], [0, 1], [1, 0], [1, 1]], G = { OR: [0, 1, 1, 1], AND: [0, 0, 0, 1], XOR: [0, 1, 1, 0] }; let g = 'OR', w, b, i, ep, log, clean, done; const Y = () => G[g], pr = x => +(w[0] * x[0] + w[1] * x[1] + b >= 0);
  const p = new Plot(u.sub(), { x: [-.6, 1.8], y: [-.6, 1.8], h: .5, max: 330, xl: 'x₁', yl: 'x₂', alt: 'خط قرار Perceptron على بوابة منطقية', under: p => w && p.heat([g, w, b].join(), (x, y) => pr([x, y]), v => v ? al(T.a, .14) : al(T.b, .1)), paint: p => { if (!w) return; p.hyper(w, b, T.ink, 2.5); X.forEach((x, k) => { p.dot(x[0], x[1], Y()[k] ? T.a : T.b, 10, Y()[k] ? 'o' : 's'); if (k === i && !done) p.dot(x[0], x[1], T.ink, 16, 'o', 'hollow'); p.text(`y=${Y()[k]}`, p.X(x[0]) + 30, p.Y(x[1]) - 14, T.ink, 'center', 13, 1); }); } }), tb = u.sub('sub log');
  const reset = () => { tk.stop(); w = [0, 0]; b = 0; i = 0; ep = 1; log = []; clean = 0; done = ''; up(); }, step = () => { if (done) return false; const x = X[i], z = w[0] * x[0] + w[1] * x[1] + b, h = +(z >= 0), e = Y()[i] - h; w = w.map((v, k) => v + e * x[k]); b += e; log.push([ep, `(${x})`, Y()[i], z, h, e, `(${w})`, b]); clean = e ? 0 : clean + 1; i++; if (i === 4) { i = 0; if (clean >= 4) done = 'ok'; else if (ep >= 12) done = 'no'; ep++; } up(); return !done; }, tk = ticker(host, 320, step);
  u.seg('البوابة', Object.keys(G).map(k => [k, k]), g, k => { g = k; reset(); }); u.btns([['خطوة', () => { tk.stop(); step(); }, 1], ['شغّل حتى النهاية', () => tk.start()], ['من البداية', reset]]); const st = u.stats(), nt = u.note();
  const up = () => { st([['w', num(`(${w})`)], ['b', num(String(b))], ['epoch', num(String(done ? ep - 1 : ep))]]); nt(done === 'ok' ? '<b class="verdict">تقارب.</b> epoch كاملة دون خطأ، إذن توقف.' : done ? '<b class="verdict">لم يتقارب.</b> بعد 12 epoch ما زال يخطئ: لا يوجد خط واحد يفصل XOR.' : 'الدائرة تشير إلى المثال التالي. الأوزان تتغير فقط عند الخطأ.'); tb.innerHTML = `<table><tr>${['epoch', 'x', 'y', 'z', 'ŷ', 'err', 'w', 'b'].map(t => `<th>${t}</th>`).join('')}</tr>${log.slice(-9).map(l => `<tr class="${l[5] ? 'hi' : ''}">${l.map(c => `<td>${c}</td>`).join('')}</tr>`).join('') || '<tr><td colspan="8">w = (0,0), b = 0, α = 1</td></tr>'}</table>`; p.render(); }; reset();
};

SIM.cm = host => {
  const u = ui(host); let t = .5, pv = '.5', N = 1000; const m0 = .36, m1 = .64, s = .13, tpr = t => 1 - phi((t - m1) / s), fpr = t => 1 - phi((t - m0) / s), pdf = (x, m) => Math.exp(-((x - m) ** 2) / (2 * s * s));
  const p = new Plot(u.sub(), { x: [0, 1], y: [0, 1.15], h: .42, max: 280, noY: 1, xl: 'الاحتمال الذي يعطيه النموذج للمرض', alt: 'توزيع السليمين والمرضى والعتبة', paint: p => { const a = (m, c, k) => { const q = range(101).map(i => [i / 100, pdf(i / 100, m) * k]), g = p.g; g.beginPath(); g.moveTo(p.X(0), p.Y(0)); q.forEach(([x, y]) => g.lineTo(p.X(x), p.Y(y))); g.lineTo(p.X(1), p.Y(0)); g.fillStyle = al(c, .25); g.fill(); p.line(q, c, 2.5); }; const P = +pv, k = Math.max(P, 1 - P); a(m0, T.a, (1 - P) / k); a(m1, T.b, P / k); p.line([[t, 0], [t, 1.1]], T.ink, 3); p.tag('سليم', m0, 1.07 * (1 - P) / k, T.a, -36); p.tag('مريض', m1, Math.max(1.07 * P / k, .12), T.b, 40); p.tag('العتبة', t, .12, T.ink); } });
  const mx = u.sub('sub cmx'), q = new Plot(u.sub(), { x: [0, 1], y: [0, 1], h: .4, min: 210, max: 250, xl: 'FPR', yl: 'TPR = Recall', alt: 'منحنى ROC', paint: q => { q.line([[0, 0], [1, 1]], T.mute, 1.5, [5, 4]); q.line(range(101).map(i => [fpr(i / 100), tpr(i / 100)]), T.a, 3); q.dot(fpr(t), tpr(t), T.ink, 8, 'd'); q.tag('ROC', .3, tpr(.45), T.a, 0, 22); } });
  const R = u.range('العتبة threshold', .02, .98, .01, t, v => { t = v; up(); }, v => fx(v)); u.seg('نسبة المرضى الحقيقية', [['.5', '50%'], ['.1', '10%'], ['.01', '1%']], pv, k => { pv = k; up(); }); const st = u.stats(), nt = u.note();
  const up = () => { const P = Math.round(N * pv), n = N - P, TP = Math.round(P * tpr(t)), FN = P - TP, FP = Math.round(n * fpr(t)), TN = n - FP, pr = TP / (TP + FP), rc = TP / P; mx.innerHTML = `<table class="cmt" dir="ltr"><tr><th></th><th>Predicted +</th><th>Predicted −</th></tr><tr><th>Actual +</th><td class="g">TP<b>${TP}</b></td><td class="w">FN<b>${FN}</b></td></tr><tr><th>Actual −</th><td class="w">FP<b>${FP}</b></td><td class="g">TN<b>${TN}</b></td></tr></table>`; const z = v => Number.isFinite(v) ? num(v * 100, 1) + '%' : '—'; st([['Accuracy', z((TP + TN) / N)], ['Precision', z(pr)], ['Recall', z(rc), 'big'], ['Specificity', z(TN / n)], ['F1', z(2 * TP / (2 * TP + FP + FN))]]); nt(pv === '.01' && t > .85 ? 'Accuracy عالية جدًا وRecall منهار: النموذج يفوّت المرضى. هذا هو فخ Accuracy مع البيانات غير المتوازنة.' : t < .4 ? 'عتبة منخفضة: نكشف أغلب المرضى (Recall مرتفع) مقابل إنذارات كاذبة أكثر.' : t > .62 ? 'عتبة مرتفعة: إنذارات كاذبة أقل (Precision أعلى)، لكن مرضى أكثر يفلتون.' : 'حرّك العتبة وراقب كيف يرتفع أحد المقياسين وينخفض الآخر.'); p.render(); q.render(); };
  p.drag({ pts: () => [1], at: () => [t, .5], move: (_, x) => { t = clamp(x, .02, .98); R.set(t); up(); }, tap: x => { t = clamp(x, .02, .98); R.set(t); up(); } }); up();
};
