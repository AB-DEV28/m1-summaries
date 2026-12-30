'use strict';
/* ---------- IPv4 arithmetic ---------- */
const IP = {
  n(s) { const m = /^\s*(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\s*$/.exec(s); if (!m || m.slice(1).some(x => +x > 255)) return null; return m.slice(1).reduce((a, x) => a * 256 + +x, 0); },
  s: n => [24, 16, 8, 0].map(k => Math.floor(n / 2 ** k) % 256).join('.'),
  mask: p => p === 0 ? 0 : 4294967296 - 2 ** (32 - p),
  /* prefix length of a mask, or null when its bits are not contiguous */
  len(n) { for (let p = 0; p <= 32; p++) if (IP.mask(p) === n) return p; return null; },
  net: (n, p) => Math.floor(n / 2 ** (32 - p)) * 2 ** (32 - p), bc: (n, p) => IP.net(n, p) + 2 ** (32 - p) - 1,
  hosts: p => p >= 31 ? 0 : 2 ** (32 - p) - 2, same: (a, b, p) => IP.net(a, p) === IP.net(b, p),
  bits: n => n.toString(2).padStart(32, '0'), need: k => { let b = 0; while (2 ** b < k) b++; return b; }, hostBits: h => { let b = 2; while (2 ** b - 2 < h) b++; return b; }
};
/* largest first, one after the other: always aligned */
function vlsm(base, p, list) { let cur = base; const end = base + 2 ** (32 - p), out = []; [...list].sort((a, b) => b.h - a.h).forEach(x => { const b = IP.hostBits(x.h), size = 2 ** b, ok = cur + size <= end; out.push({ ...x, b, size, p: 32 - b, net: cur, ok }); if (ok) cur += size; }); return { out, used: cur - base, end }; }

/* ---------- distance vector, synchronous rounds ---------- */
/* links: [a, b, cost]; returns rounds[t][node] = { via: { dest: { neighbour: cost } }, D: { dest: [cost, next] } } */
function dvRounds(nodes, links, max = 30) {
  const nb = Object.fromEntries(nodes.map(n => [n, {}])); links.forEach(([a, b, c]) => { nb[a][b] = c; nb[b][a] = c; });
  const best = v => { let m = [Infinity, null]; for (const k in v) if (v[k] < m[0]) m = [v[k], k]; return m; }, R = [];
  let D = Object.fromEntries(nodes.map(n => [n, Object.fromEntries(nodes.map(d => [d, d === n ? [0, n] : nb[n][d] !== undefined ? [nb[n][d], d] : [Infinity, null]]))]));
  R.push(Object.fromEntries(nodes.map(n => [n, { D: D[n], via: Object.fromEntries(nodes.filter(d => d !== n).map(d => [d, nb[n][d] !== undefined ? { [d]: nb[n][d] } : {}])), ch: true }])));
  for (let t = 1; t <= max; t++) { const N = {}, S = {}; nodes.forEach(n => { N[n] = {}; S[n] = { via: {} }; nodes.forEach(d => { if (d === n) { N[n][d] = [0, n]; return; } const v = {}; for (const k in nb[n]) v[k] = nb[n][k] + D[k][d][0]; S[n].via[d] = v; N[n][d] = best(v); }); S[n].D = N[n]; S[n].ch = nodes.some(d => N[n][d][0] !== D[n][d][0]); }); D = N; R.push(S); if (!nodes.some(n => S[n].ch)) break; }
  return R;
}
/* routes to one destination after a failure. start: {node: [cost, next]}; fixed: nodes that keep a direct cost */
function countInf(nb, start, fixed, { mode = 'none', inf = 16, max = 40 } = {}) {
  let S = start; const R = [S], said = (S, from, to) => { const r = S[from]; if (mode !== 'none' && r[1] === to) return Infinity; return r[0]; };
  for (let t = 0; t < max; t++) { const N = {}; for (const n in S) { if (n in fixed) { N[n] = fixed[n]; continue; } let b = [Infinity, null]; for (const k in nb[n]) { const c = nb[n][k] + said(S, k, n); if (c < b[0]) b = [c, k]; } N[n] = b[0] >= inf ? [Infinity, null] : b; } R.push(N); const same = Object.keys(N).every(n => N[n][0] === S[n][0] && N[n][1] === S[n][1]); S = N; if (same) { R.pop(); break; } }
  return R;
}
/* ---------- TCP congestion window, one value per round ---------- */
/* ev: { round: 'dup' | 'to' } = loss detected at the end of this round */
function cwndRun(kind, { ss = 8, rounds = 15, ev = {}, plus = 0 } = {}) { let c = 1, th = ss; const o = []; for (let r = 1; r <= rounds; r++) { o.push({ r, c, th, mode: c < th ? 'slow start' : 'congestion avoidance', ev: ev[r] }); if (ev[r]) { th = Math.max(2, Math.floor(c / 2)); c = ev[r] === 'to' || kind === 'tahoe' ? 1 : th + plus; } else c = c < th ? Math.min(c * 2, th) : c + 1; } return o; }
if (typeof module !== 'undefined') module.exports = { IP, vlsm, dvRounds, countInf, cwndRun };
