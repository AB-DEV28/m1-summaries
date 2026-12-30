'use strict';
/* Pure computations behind the simulations; no page access, so they can be tested alone. */
const TE = {};

/* ---------- SHA-256 of a text, as 64 hex digits ---------- */
{
  const K = [], H0 = []; let n = 2;
  const frac = x => ((x - Math.floor(x)) * 4294967296) | 0;
  while (K.length < 64) { let p = true; for (let i = 2; i * i <= n; i++) if (n % i === 0) { p = false; break; } if (p) { if (H0.length < 8) H0.push(frac(Math.sqrt(n))); K.push(frac(Math.cbrt(n))); } n++; }
  const enc = new TextEncoder();
  TE.sha = s => {
    const b = enc.encode(s), L = b.length, N = ((L + 8) >> 6) + 1, W = new Int32Array(N * 16), w = new Int32Array(64), h = H0.slice();
    for (let i = 0; i < L; i++) W[i >> 2] |= b[i] << (24 - (i % 4) * 8);
    W[L >> 2] |= 0x80 << (24 - (L % 4) * 8); W[N * 16 - 1] = L * 8;
    const r = (x, k) => (x >>> k) | (x << (32 - k));
    for (let o = 0; o < W.length; o += 16) {
      let [a, c, d, e, f, g, i, j] = h;
      for (let t = 0; t < 64; t++) {
        if (t < 16) w[t] = W[o + t]; else { const x = w[t - 15], y = w[t - 2]; w[t] = (w[t - 16] + (r(x, 7) ^ r(x, 18) ^ (x >>> 3)) + w[t - 7] + (r(y, 17) ^ r(y, 19) ^ (y >>> 10))) | 0; }
        const t1 = (j + (r(f, 6) ^ r(f, 11) ^ r(f, 25)) + ((f & g) ^ (~f & i)) + K[t] + w[t]) | 0, t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & c) ^ (a & d) ^ (c & d))) | 0;
        j = i; i = g; g = f; f = (e + t1) | 0; e = d; d = c; c = a; a = (t1 + t2) | 0;
      }
      [a, c, d, e, f, g, i, j].forEach((v, k) => { h[k] = (h[k] + v) | 0; });
    }
    return h.map(v => (v >>> 0).toString(16).padStart(8, '0')).join('');
  };
}
TE.merkle = L => { const lv = [L.map(TE.sha)]; while (lv[lv.length - 1].length > 1) { const a = lv[lv.length - 1], b = []; for (let i = 0; i < a.length; i += 2) b.push(TE.sha(a[i] + (a[i + 1] || a[i]))); lv.push(b); } return lv; };
/* positions [level, index] of the siblings that prove leaf i */
TE.proof = (lv, i) => { const p = []; for (let l = 0; l < lv.length - 1; l++) { p.push([l, i ^ 1]); i >>= 1; } return p; };

/* ---------- toy RSA signature: two 20-bit primes, for teaching only ---------- */
{
  const p = 1000003n, q = 1000033n, n = p * q, phi = (p - 1n) * (q - 1n), e = 65537n;
  const pw = (b, x, m) => { let r = 1n; b %= m; while (x > 0n) { if (x & 1n) r = r * b % m; b = b * b % m; x >>= 1n; } return r; };
  const inv = (a, m) => { let [r0, r1, s0, s1] = [m, a, 0n, 1n]; while (r1) { const k = r0 / r1;[r0, r1] = [r1, r0 - k * r1];[s0, s1] = [s1, s0 - k * s1]; } return (s0 % m + m) % m; };
  const d = inv(e, phi), dig = s => BigInt('0x' + TE.sha(s).slice(0, 9));
  TE.rsa = { n, e, d, digest: dig, sign: s => pw(dig(s), d, n), check: (s, g) => pw(BigInt(g), e, n) === dig(s), open: g => pw(BigInt(g), e, n) };
}
/* ---------- consensus ---------- */
/* Nakamoto (2008): probability that an attacker with share q ever catches up from z blocks behind */
TE.catchUp = (q, z) => { const p = 1 - q; if (q >= p) return 1; const l = z * q / p; let s = 1, t = Math.exp(-l); for (let k = 0; k <= z; k++) { if (k) t *= l / k; s -= t * (1 - (q / p) ** (z - k)); } return Math.max(0, s); };
TE.bft = n => { const f = Math.floor((n - 1) / 3); return { f, quorum: Math.ceil((n + f + 1) / 2), raft: Math.floor((n - 1) / 2) }; };
TE.pbftMsgs = n => (n - 1) + (n - 1) * (n - 1) + n * (n - 1); /* pre-prepare, prepare, commit */

/* ---------- MQTT topic filter: + one level, # the rest ---------- */
TE.topic = (f, t) => { const F = f.split('/'), P = t.split('/'); for (let i = 0; i < F.length; i++) { if (F[i] === '#') return i === F.length - 1; if (i >= P.length || (F[i] !== '+' && F[i] !== P[i])) return false; } return F.length === P.length; };
TE.okFilter = f => { const F = f.split('/'); return f.length > 0 && F.every((x, i) => (x === '#' ? i === F.length - 1 : x === '+' || !/[+#]/.test(x))); };
/* n messages over a link that loses a share p of packets, retried until acknowledged */
TE.qos = (level, n, p, r) => {
  let sent = 0, got = 0, lost = 0, dup = 0; const log = [];
  for (let i = 0; i < n; i++) {
    let c = 0;
    if (level === 0) { sent++; if (r() >= p) c = 1; }
    else if (level === 1) { for (let k = 0; k < 200; k++) { sent++; if (r() < p) continue; c++; sent++; if (r() >= p) break; } }
    else { let have = false; for (let k = 0; k < 200; k++) { sent++; if (r() < p) continue; have = true; sent++; if (r() >= p) break; } for (let k = 0; k < 200; k++) { sent++; if (r() < p) continue; sent++; if (r() >= p) break; } c = have ? 1 : 0; }
    if (!c) lost++; else { got++; dup += c - 1; } log.push(c);
  }
  return { sent, got, lost, dup, log };
};

/* ---------- learning ---------- */
TE.Phi = x => { const t = 1 / (1 + .2316419 * Math.abs(x)), d = .3989422804 * Math.exp(-x * x / 2), p = d * t * (.31938153 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return x > 0 ? 1 - p : p; };
TE.solve = (A, b) => { const n = b.length, M = A.map((r, i) => [...r, b[i]]); for (let i = 0; i < n; i++) { let p = i; for (let j = i + 1; j < n; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j;[M[i], M[p]] = [M[p], M[i]]; for (let j = 0; j < n; j++) if (j !== i) { const f = M[j][i] / M[i][i]; for (let k = i; k <= n; k++) M[j][k] -= f * M[i][k]; } } return M.map((r, i) => r[n] / r[i]); };
/* Legendre polynomials keep the system well conditioned on [-1, 1] */
TE.leg = (d, x) => { const P = [1, x]; for (let k = 1; k < d; k++) P.push(((2 * k + 1) * x * P[k] - k * P[k - 1]) / (k + 1)); return P.slice(0, d + 1); };
TE.poly = (X, Y, d, lam) => { const B = X.map(x => TE.leg(d, x)), m = d + 1, A = [...Array(m)].map((_, i) => [...Array(m)].map((_, j) => B.reduce((s, r) => s + r[i] * r[j], 0) + (i === j ? (i ? lam : 0) + 1e-10 : 0))), b = [...Array(m)].map((_, i) => B.reduce((s, r, k) => s + r[i] * Y[k], 0)), w = TE.solve(A, b); return x => TE.leg(d, x).reduce((s, v, i) => s + v * w[i], 0); };
TE.softmax = (z, t) => { const m = Math.max(...z), e = z.map(v => Math.exp((v - m) / t)), s = e.reduce((a, b) => a + b, 0); return e.map(v => v / s); };
/* one FedAvg round on quadratic losses: c = [optimum x, optimum y, curvature x, curvature y, samples] */
TE.fedRound = (w, C, E, lr) => { const N = C.reduce((s, c) => s + c[4], 0), paths = C.map(c => { let p = [...w], o = [p]; for (let i = 0; i < E; i++) { p = [p[0] - lr * c[2] * (p[0] - c[0]), p[1] - lr * c[3] * (p[1] - c[1])]; o.push(p); } return o; }); const nw = [0, 1].map(k => paths.reduce((s, p, i) => s + p[p.length - 1][k] * C[i][4] / N, 0)); return { paths, w: nw }; };
TE.fedOpt = C => [0, 1].map(k => C.reduce((s, c) => s + c[4] * c[2 + k] * c[k], 0) / C.reduce((s, c) => s + c[4] * c[2 + k], 0));

/* ---------- networks ---------- */
TE.fspl = (ghz, km) => 92.45 + 20 * Math.log10(ghz) + 20 * Math.log10(km);
TE.reach = (ghz, db) => 10 ** ((db - 92.45 - 20 * Math.log10(ghz)) / 20); /* km */
/* normalised power of an N x N half-wavelength array steered to (t0, p0) */
TE.af = (N, t, p, t0, p0) => { const u = Math.sin(t) * Math.cos(p) - Math.sin(t0) * Math.cos(p0), v = Math.sin(t) * Math.sin(p) - Math.sin(t0) * Math.sin(p0), g = x => { const a = Math.PI * x / 2; return Math.abs(Math.sin(a)) < 1e-9 ? 1 : Math.sin(N * a) / (N * Math.sin(a)); }; return (g(u) * g(v)) ** 2; };

/* ---------- quantum: amplitudes are [re, im] ---------- */
const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], cadd = (a, b) => [a[0] + b[0], a[1] + b[1]], S2 = Math.SQRT1_2;
TE.G = { X: [[[0, 0], [1, 0]], [[1, 0], [0, 0]]], Y: [[[0, 0], [0, -1]], [[0, 1], [0, 0]]], Z: [[[1, 0], [0, 0]], [[0, 0], [-1, 0]]], H: [[[S2, 0], [S2, 0]], [[S2, 0], [-S2, 0]]], S: [[[1, 0], [0, 0]], [[0, 0], [0, 1]]] };
TE.ry = t => [[[Math.cos(t / 2), 0], [-Math.sin(t / 2), 0]], [[Math.sin(t / 2), 0], [Math.cos(t / 2), 0]]];
/* apply a 2x2 gate to qubit q (0 = leftmost) of an n-qubit state */
TE.gate = (s, g, q, n) => { const o = s.map(a => [...a]), b = 1 << (n - 1 - q); for (let i = 0; i < s.length; i++) if (!(i & b)) { const a0 = s[i], a1 = s[i | b]; o[i] = cadd(cmul(g[0][0], a0), cmul(g[0][1], a1)); o[i | b] = cadd(cmul(g[1][0], a0), cmul(g[1][1], a1)); } return o; };
TE.cnot = (s, c, t, n) => { const C = 1 << (n - 1 - c), D = 1 << (n - 1 - t); return s.map((a, i) => (i & C ? s[i ^ D] : a)); };
TE.prob = s => s.map(a => a[0] * a[0] + a[1] * a[1]);
TE.bloch = ([a, b]) => { const m = cmul([a[0], -a[1]], b); return [2 * m[0], 2 * m[1], a[0] * a[0] + a[1] * a[1] - b[0] * b[0] - b[1] * b[1]]; };
TE.grover = (N, w, k) => { let a = Array(N).fill(1 / Math.sqrt(N)); for (let i = 0; i < k; i++) { a[w] = -a[w]; const m = a.reduce((s, v) => s + v, 0) / N; a = a.map(v => 2 * m - v); } return a; };
/* BB84: bases and bits drawn at random; Eve measures in a random basis and resends */
TE.bb84 = (n, eve, r) => { const o = []; for (let i = 0; i < n; i++) { const a = r() < .5 ? 0 : 1, ba = r() < .5 ? 0 : 1, bb = r() < .5 ? 0 : 1; let v = a, b = ba, be = -1; if (r() < eve) { be = r() < .5 ? 0 : 1; if (be !== b) v = r() < .5 ? 0 : 1; b = be; } const m = bb === b ? v : r() < .5 ? 0 : 1; o.push({ a, ba, be, bb, m, keep: ba === bb }); } const k = o.filter(x => x.keep), err = k.filter(x => x.a !== x.m).length; return { o, kept: k.length, err, qber: k.length ? err / k.length : 0 }; };

/* ---------- robots and twins ---------- */
TE.astar = (W, H, block, s, t) => { const id = (x, y) => y * W + x, g = new Map([[id(...s), 0]]), from = new Map(), open = [[0, s]], seen = new Set(); const h = (x, y) => Math.abs(x - t[0]) + Math.abs(y - t[1]); while (open.length) { let b = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[b][0]) b = i; const [x, y] = open.splice(b, 1)[0][1], k = id(x, y); if (seen.has(k)) continue; seen.add(k); if (x === t[0] && y === t[1]) { const p = [[x, y]]; let c = k; while (from.has(c)) { c = from.get(c); p.unshift([c % W, Math.floor(c / W)]); } return { path: p, seen: seen.size }; } for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, c = y + dy; if (a < 0 || c < 0 || a >= W || c >= H || block.has(id(a, c))) continue; const n = g.get(k) + 1; if (n < (g.has(id(a, c)) ? g.get(id(a, c)) : 1e9)) { g.set(id(a, c), n); from.set(id(a, c), k); open.push([n + h(a, c), [a, c]]); } } } return { path: null, seen: seen.size }; };
/* unit mass with friction and a constant load, driven to 1 */
TE.pid = (kp, ki, kd, load = .6, delay = 0, T = 12, dt = .01) => { let x = 0, v = 0, I = 0, pe = 1; const q = [], o = [], n = Math.round(delay / dt); for (let i = 0; i <= T / dt; i++) { const e = 1 - x; q.push(e); const m = q[Math.max(0, i - n)]; I += m * dt; const u = Math.max(-20, Math.min(20, kp * m + ki * I + kd * (m - pe) / dt * (i ? 1 : 0))); pe = m; v += (u - load - 1.2 * v) * dt; x += v * dt; if (Math.abs(x) > 1e3) x = Math.sign(x) * 1e3; if (i % 5 === 0) o.push([i * dt, x]); } return o; };
if (typeof module !== 'undefined') module.exports = TE;
