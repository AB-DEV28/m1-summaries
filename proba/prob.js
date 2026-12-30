'use strict';
/* probability engine: every number shown on the page comes from here */
const comb = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
const lfact = n => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
const LAW = {
  bern: { name: 'Bernoulli', pmf: (k, { p }) => k === 1 ? p : k === 0 ? 1 - p : 0, E: ({ p }) => p, V: ({ p }) => p * (1 - p), max: () => 1, min: 0, draw: ({ p }, r) => +(r() < p) },
  bin: { name: 'Binomial', pmf: (k, { n, p }) => k < 0 || k > n ? 0 : comb(n, k) * p ** k * (1 - p) ** (n - k), E: ({ n, p }) => n * p, V: ({ n, p }) => n * p * (1 - p), max: ({ n }) => n, min: 0, draw: ({ n, p }, r) => { let s = 0; for (let i = 0; i < n; i++) s += r() < p; return s; } },
  pois: { name: 'Poisson', pmf: (k, { l }) => k < 0 ? 0 : Math.exp(k * Math.log(l) - l - lfact(k)), E: ({ l }) => l, V: ({ l }) => l, max: ({ l }) => Math.ceil(l + 4.5 * Math.sqrt(l) + 2), min: 0, draw: ({ l }, r) => { let k = 0, q = Math.exp(-l), s = r(); while (s > q) { k++; s *= r(); } return k; } },
  geo: { name: 'Geometric', pmf: (k, { p }) => k < 1 ? 0 : p * (1 - p) ** (k - 1), E: ({ p }) => 1 / p, V: ({ p }) => (1 - p) / p ** 2, max: ({ p }) => Math.min(40, Math.ceil(Math.log(.004) / Math.log(1 - Math.min(p, .99))) + 1), min: 1, draw: ({ p }, r) => { let k = 1; while (r() >= p && k < 999) k++; return k; } },
  die: { name: 'Die', pmf: k => k >= 1 && k <= 6 ? 1 / 6 : 0, E: () => 3.5, V: () => 35 / 12, max: () => 6, min: 1, draw: (_, r) => 1 + Math.floor(r() * 6) }
};
/* normal CDF via the error function (series / continued fraction) */
const erf = x => { const a = Math.abs(x); let s; if (a < 2.5) { let t = a; s = a; for (let n = 1; n < 80; n++) { t *= -a * a / n; s += t / (2 * n + 1); } s *= 2 / Math.sqrt(Math.PI); } else { let f = 0; for (let k = 60; k > 0; k--) f = k / 2 / (a + f); s = 1 - Math.exp(-a * a) / Math.sqrt(Math.PI) / (a + f); } return x < 0 ? -s : s; };
const Phi = z => .5 * (1 + erf(z / Math.SQRT2));
const CONT = {
  uni: { name: 'Uniform', pdf: (x, { a, b }) => x >= a && x <= b ? 1 / (b - a) : 0, cdf: (x, { a, b }) => clamp((x - a) / (b - a), 0, 1), E: ({ a, b }) => (a + b) / 2, V: ({ a, b }) => (b - a) ** 2 / 12 },
  exp: { name: 'Exponential', pdf: (x, { l }) => x < 0 ? 0 : l * Math.exp(-l * x), cdf: (x, { l }) => x < 0 ? 0 : 1 - Math.exp(-l * x), E: ({ l }) => 1 / l, V: ({ l }) => 1 / l ** 2 },
  nor: { name: 'Normal', pdf: (x, { m, s }) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI)), cdf: (x, { m, s }) => Phi((x - m) / s), E: ({ m }) => m, V: ({ s }) => s * s }
};
const integ = (f, a, b, n = 400) => { if (b <= a) return 0; const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };
/* nearest simple fraction, or null */
const frac = (v, D = 300) => { const s = v < 0 ? '−' : '', a = Math.abs(v); for (let d = 1; d <= D; d++) { const n = Math.round(a * d); if (Math.abs(n / d - a) < 1e-9) return d === 1 ? s + n : `${s}${n}/${d}`; } return null; };
const show = (v, d = 3) => { const f = frac(v); return f && f.includes('/') ? `${f} ≈ ${fx(v, d)}` : f ?? fx(v, d); };
/* families of subsets of {x1..xn} as sets of bitmasks */
const sigmaCheck = (F, n = 3) => { const E = (1 << n) - 1, no = []; if (!F.has(E)) no.push(['E']); for (const a of F) if (!F.has(E ^ a)) no.push(['c', a]); for (const a of F) for (const b of F) if (a < b && !F.has(a | b)) no.push(['u', a, b]); return no; };
const sigmaGen = (G, n = 3) => { const E = (1 << n) - 1, F = new Set([0, E, ...G]); let z; do { z = F.size; for (const a of [...F]) { F.add(E ^ a); for (const b of [...F]) F.add(a | b); } } while (F.size > z); return F; };
/* joint table statistics */
function joint(X, Y, P) {
  const px = P.map(r => sum(r)), py = Y.map((_, j) => sum(P.map(r => r[j]))), E = (v, p) => sum(v.map((a, i) => a * p[i])), ex = E(X, px), ey = E(Y, py), vx = E(X.map(a => a * a), px) - ex ** 2, vy = E(Y.map(a => a * a), py) - ey ** 2, exy = sum(P.map((r, i) => sum(r.map((q, j) => q * X[i] * Y[j])))), cov = exy - ex * ey;
  return { px, py, ex, ey, vx, vy, exy, cov, rho: vx > 1e-12 && vy > 1e-12 ? cov / Math.sqrt(vx * vy) : NaN, tot: sum(px), ind: P.every((r, i) => r.every((q, j) => Math.abs(q - px[i] * py[j]) < 1e-9)), F: (x, y) => sum(P.map((r, i) => X[i] <= x ? sum(r.map((q, j) => Y[j] <= y ? q : 0)) : 0)) };
}
const bayes = (prior, lik) => { const j = prior.map((p, i) => p * lik[i]), t = sum(j); return { j, t, post: j.map(v => t ? v / t : 0) }; };
