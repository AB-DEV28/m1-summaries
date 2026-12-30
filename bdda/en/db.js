'use strict';
/* ---------- a small MongoDB: shell parser, filters, updates, aggregation ---------- */
const Mongo = (() => {
  const isO = v => v && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Date) && !(v instanceof RegExp);
  const clone = v => v instanceof Date ? new Date(+v) : Array.isArray(v) ? v.map(clone) : isO(v) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clone(x)])) : v;
  const rank = v => v === undefined || v === null ? 0 : typeof v === 'number' ? 1 : typeof v === 'string' ? 2 : isO(v) ? 3 : Array.isArray(v) ? 4 : typeof v === 'boolean' ? 5 : 6;
  const ord = (a, b) => { const r = rank(a) - rank(b); if (r) return r; if (a == null) return 0; if (isO(a) || Array.isArray(a)) { const s = JSON.stringify(a), t = JSON.stringify(b); return s < t ? -1 : s > t ? 1 : 0; } return a < b ? -1 : a > b ? 1 : 0; };
  const eq = (a, b) => ord(a, b) === 0;
  const err = m => { throw new Error(m); };

  /* --- parser --- */
  function parse(src) {
    let i = 0; const S = src; const at = () => { const l = S.slice(0, i).split('\n').length; return ` (line ${l})`; };
    const ws = () => { for (; ;) { while (/\s/.test(S[i] || '')) i++; if (S.startsWith('//', i)) { while (i < S.length && S[i] !== '\n') i++; } else if (S.startsWith('/*', i)) { const e = S.indexOf('*/', i); i = e < 0 ? S.length : e + 2; } else return; } };
    const need = c => { ws(); if (S[i] !== c) err(`Expected ${c} but found ${S[i] === undefined ? 'end of text' : S[i]}${at()}`); i++; };
    const id = () => { ws(); const m = /^[A-Za-z_$][\w$]*/.exec(S.slice(i)); if (!m) err(`Unrecognised word${at()}`); i += m[0].length; return m[0]; };
    const str = () => { const q = S[i++]; let o = ''; while (S[i] !== q) { if (S[i] === undefined || S[i] === '\n') err(`A string was not closed with ${q}${at()}`); if (S[i] === '\\') i++; o += S[i++]; } i++; return o; };
    const args = () => { need('('); const a = []; ws(); while (S[i] !== ')') { a.push(val()); ws(); if (S[i] === ',') { i++; ws(); } else if (S[i] !== ')') err(`Missing a comma or a closing parenthesis )${at()}`); } i++; return a; };
    function val() {
      ws(); const c = S[i];
      if (c === '{') { i++; const o = {}; ws(); while (S[i] !== '}') { const k = S[i] === '"' || S[i] === "'" ? str() : /\d/.test(S[i] || '') ? String(val()) : (() => { const k = id(); ws(); if (S[i] === '.') err(`A path containing a dot must be written in quotes: "${k}.…"${at()}`); return k; })(); need(':'); o[k] = val(); ws(); if (S[i] === ',') { i++; ws(); } else if (S[i] !== '}') err(`Missing a comma or a closing brace }${at()}`); } i++; return o; }
      if (c === '[') { i++; const a = []; ws(); while (S[i] !== ']') { a.push(val()); ws(); if (S[i] === ',') { i++; ws(); } else if (S[i] !== ']') err(`Missing a comma or a closing bracket ]${at()}`); } i++; return a; }
      if (c === '"' || c === "'") return str();
      if (c === '/') { let j = ++i, r = ''; while (S[i] !== '/') { if (S[i] === undefined) err('A regular expression was not closed with /'); if (S[i] === '\\') r += S[i++]; r += S[i++]; } i++; const f = /^[ims]*/.exec(S.slice(i))[0]; i += f.length; return new RegExp(r, f); }
      const n = /^-?\d+(\.\d+)?/.exec(S.slice(i)); if (n) { i += n[0].length; return +n[0]; }
      const w = id(); if (w === 'true') return true; if (w === 'false') return false; if (w === 'null') return null; if (w === 'undefined') return undefined;
      const f = w === 'new' ? id() : w;
      if (f === 'ISODate' || f === 'Date') { const a = args(); const d = a.length ? new Date(a[0]) : new Date(); if (isNaN(d)) err(`Invalid date${at()}`); return d; }
      if (/^(NumberInt|NumberLong|NumberDecimal)$/.test(f)) return +args()[0]; if (f === 'ObjectId') { const a = args(); return 'ObjectId:' + (a[0] || oid()); }
      err(`Unknown word: ${f}. Strings must be written in quotes${at()}`);
    }
    const out = [];
    for (; ;) {
      ws(); while (S[i] === ';') { i++; ws(); } if (i >= S.length) break;
      const w = id();
      if (w === 'use') { ws(); const m = /^[\w-]+/.exec(S.slice(i)); if (!m) err('Write the database name after use'); i += m[0].length; out.push({ use: m[0] }); continue; }
      if (w === 'show') { out.push({ show: id() }); continue; }
      if (w !== 'db') err(`Every command starts with db. — for example db.orders.find()${at()}`);
      const chain = []; let coll = null; need('.'); coll = id(); ws();
      if (S[i] === '(') { chain.push([coll, args()]); coll = null; }
      while (ws(), S[i] === '.') { i++; const m = id(); chain.push([m, args()]); }
      out.push({ coll, chain }); ws(); if (S[i] === ')' || S[i] === '}' || S[i] === ']') err(`Extra closing character ${S[i]}${at()}`);
    }
    return out;
  }
  const oid = () => Array.from({ length: 24 }, () => '0123456789abcdef'[Math.random() * 16 | 0]).join('');

  /* --- filters --- */
  function reach(d, path) { let cur = [d]; for (const p of path.split('.')) { const nx = []; for (const v of cur) { if (Array.isArray(v)) { if (/^\d+$/.test(p)) { if (+p < v.length) nx.push(v[p]); } else v.forEach(e => { if (isO(e) && p in e) nx.push(e[p]); }); } else if (isO(v) && p in v) nx.push(v[p]); } cur = nx; } return cur; }
  const cand = (d, path) => { const o = []; for (const v of reach(d, path)) { o.push(v); if (Array.isArray(v)) o.push(...v); } return o; };
  const same = (a, b) => rank(a) === rank(b);
  function test(d, path, c) {
    if (isO(c) && Object.keys(c).some(k => k[0] === '$')) return Object.entries(c).every(([op, x]) => {
      const V = cand(d, path);
      switch (op) {
        case '$eq': return test(d, path, x); case '$ne': return !test(d, path, x);
        case '$gt': return V.some(v => same(v, x) && ord(v, x) > 0); case '$gte': return V.some(v => same(v, x) && ord(v, x) >= 0);
        case '$lt': return V.some(v => same(v, x) && ord(v, x) < 0); case '$lte': return V.some(v => same(v, x) && ord(v, x) <= 0);
        case '$in': return x.some(y => test(d, path, y)); case '$nin': return !x.some(y => test(d, path, y));
        case '$exists': return !!x === reach(d, path).length > 0; case '$size': return reach(d, path).some(v => Array.isArray(v) && v.length === x);
        case '$all': return x.every(y => test(d, path, y)); case '$not': return !test(d, path, x);
        case '$elemMatch': return reach(d, path).some(v => Array.isArray(v) && v.some(e => elem(e, x)));
        case '$regex': return test(d, path, x instanceof RegExp ? x : new RegExp(x, c.$options || '')); case '$options': return true;
        default: err(`Unknown operator: ${op}`);
      }
    });
    const V = cand(d, path); if (c instanceof RegExp) return V.some(v => typeof v === 'string' && c.test(v));
    if (c === null || c === undefined) return !V.length || V.some(v => v === null); return V.some(v => eq(v, c));
  }
  const elem = (e, x) => Object.keys(x).some(k => k[0] === '$' && !['$and', '$or', '$nor'].includes(k)) ? test({ v: e }, 'v', x) : isO(e) && match(e, x);
  function match(d, f) { return Object.entries(f || {}).every(([k, c]) => k === '$and' ? c.every(g => match(d, g)) : k === '$or' ? c.some(g => match(d, g)) : k === '$nor' ? !c.some(g => match(d, g)) : k[0] === '$' ? err(`The operator ${k} goes inside a field, for example { price: { ${k}: … } }`) : test(d, k, c)); }

  /* --- expressions --- */
  const walk = (v, ps) => { for (let i = 0; i < ps.length; i++) { if (Array.isArray(v)) return v.map(e => walk(e, ps.slice(i))).filter(e => e !== undefined); if (!isO(v)) return undefined; v = v[ps[i]]; } return v; };
  const nums = a => a.flat(9).filter(v => typeof v === 'number');
  const AGG = { $sum: a => nums(a).reduce((s, v) => s + v, 0), $avg: a => { const n = nums(a); return n.length ? n.reduce((s, v) => s + v, 0) / n.length : null; }, $min: a => { const b = a.filter(v => v != null); return b.length ? b.reduce((m, v) => ord(v, m) < 0 ? v : m) : null; }, $max: a => { const b = a.filter(v => v != null); return b.length ? b.reduce((m, v) => ord(v, m) > 0 ? v : m) : null; } };
  function ex(e, d, vars = {}) {
    if (typeof e === 'string' && e.startsWith('$$')) { const [n, ...ps] = e.slice(2).split('.'); if (n === 'ROOT') return walk(d, ps); if (!(n in vars)) err(`Unknown variable: $$${n}`); return walk(vars[n], ps); }
    if (typeof e === 'string' && e[0] === '$') return walk(d, e.slice(1).split('.'));
    if (Array.isArray(e)) return e.map(x => { const v = ex(x, d, vars); return v === undefined ? null : v; }); if (!isO(e)) return e;
    const ks = Object.keys(e); if (!ks.length || ks[0][0] !== '$') return Object.fromEntries(ks.map(k => [k, ex(e[k], d, vars)]).filter(([, v]) => v !== undefined));
    const op = ks[0], a = e[op], A = () => (Array.isArray(a) ? a : [a]).map(x => ex(x, d, vars)), nul = v => v.some(x => x == null);
    if (AGG[op]) { const v = A(); return AGG[op](v.length === 1 && Array.isArray(v[0]) ? v[0] : v); }
    switch (op) {
      case '$multiply': { const v = A(); return nul(v) ? null : v.reduce((p, x) => p * x, 1); } case '$add': { const v = A(); return nul(v) ? null : v.reduce((p, x) => p + x, 0); }
      case '$subtract': { const v = A(); return nul(v) ? null : v[0] - v[1]; } case '$divide': { const v = A(); if (nul(v)) return null; if (!v[1]) err('Division by zero in $divide'); return v[0] / v[1]; }
      case '$round': { const [v, n = 0] = A(); return v == null ? null : Math.round(v * 10 ** n) / 10 ** n; }
      case '$size': { const v = ex(a, d, vars); if (!Array.isArray(v)) err('The argument to $size must be an array'); return v.length; }
      case '$concat': { const v = A(); return nul(v) ? null : v.join(''); } case '$toUpper': return String(ex(a, d, vars) ?? '').toUpperCase();
      case '$year': return ex(a, d, vars)?.getUTCFullYear() ?? null; case '$month': { const v = ex(a, d, vars); return v ? v.getUTCMonth() + 1 : null; }
      case '$eq': { const v = A(); return eq(...v); } case '$ne': { const v = A(); return !eq(...v); } case '$gt': { const v = A(); return ord(...v) > 0; } case '$gte': { const v = A(); return ord(...v) >= 0; } case '$lt': { const v = A(); return ord(...v) < 0; } case '$lte': { const v = A(); return ord(...v) <= 0; }
      case '$and': return A().every(Boolean); case '$or': return A().some(Boolean); case '$not': return !A()[0];
      case '$cond': { const [c, t, f] = Array.isArray(a) ? a : [a.if, a.then, a.else]; return ex(ex(c, d, vars) ? t : f, d, vars); } case '$ifNull': { const v = A(); return v.find(x => x != null) ?? null; }
      case '$in': { const v = A(); return v[1].some(x => eq(x, v[0])); } case '$first': { const v = ex(a, d, vars); return Array.isArray(v) ? v[0] : v; }
      case '$filter': { const v = ex(a.input, d, vars); return v == null ? null : v.filter(x => ex(a.cond, d, { ...vars, [a.as || 'this']: x })); }
      case '$map': return ex(a.input, d, vars).map(x => ex(a.in, d, { ...vars, [a.as || 'this']: x })); case '$literal': return a;
      default: err(`Unknown expression here: ${op}`);
    }
  }
  const put = (o, ps, v) => { for (let i = 0; i < ps.length - 1; i++) { const k = ps[i]; if (o[k] == null || typeof o[k] !== 'object') o[k] = {}; o = o[k]; } o[ps[ps.length - 1]] = v; };
  const del = (o, ps) => { for (let i = 0; i < ps.length - 1; i++) { if (o == null) return; o = Array.isArray(o) ? (o.forEach(e => del(e, ps.slice(i))), null) : o[ps[i]]; } if (Array.isArray(o)) o.forEach(e => delete e[ps[ps.length - 1]]); else if (o) delete o[ps[ps.length - 1]]; };
  const pick = (s, o, ps) => { const [k, ...r] = ps; if (Array.isArray(s)) return s.filter(isO).map((e, i) => pick(e, (o || [])[i] || {}, ps)); if (!isO(s) || !(k in s)) return o; o[k] = r.length ? (typeof s[k] === 'object' && s[k] ? pick(s[k], o[k] ?? (Array.isArray(s[k]) ? [] : {}), r) : s[k]) : clone(s[k]); return o; };
  function project(d, p, f, agg) {
    const E = Object.entries(p || {}); if (!E.length) return clone(d); const inc = E.some(([k, v]) => k !== '_id' && (v === 1 || v === true || (agg && v !== 0 && v !== false) || isO(v))), exc = E.some(([k, v]) => k !== '_id' && (v === 0 || v === false));
    if (inc && exc) err('Do not mix 1 and 0 in a projection, except _id: 0'); if (!inc) { const o = clone(d); E.forEach(([k, v]) => { if (!v) del(o, k.split('.')); }); return inc || exc || !p._id ? o : { _id: d._id }; }
    let o = {}; if (p._id === undefined || p._id === 1 || p._id === true) { if ('_id' in d) o._id = clone(d._id); }
    for (const [k, v] of E) { if (k === '_id' && (v === 0 || v === 1 || v === false || v === true)) continue; if (k.endsWith('.$')) { const a = k.slice(0, -2), i = pos(d, f, a); o[a] = i < 0 ? [] : [clone(walk(d, a.split('.'))[i])]; } else if (v === 1 || v === true) pick(d, o, k.split('.')); else { const r = ex(v, d); if (r !== undefined) put(o, k.split('.'), clone(r)); } } return o;
  }
  /* index of the array element matched by the filter, for "arr.$" */
  function pos(d, f, a) { const arr = walk(d, a.split('.')); if (!Array.isArray(arr)) return -1; const t = []; Object.entries(f || {}).forEach(([k, c]) => { if (k === a) t.push(e => isO(c) && c.$elemMatch ? elem(e, c.$elemMatch) : test({ v: e }, 'v', c)); else if (k.startsWith(a + '.')) t.push(e => isO(e) && test(e, k.slice(a.length + 1), c)); }); if (!t.length) err('The $ operator needs a condition on that same array inside the filter'); return arr.findIndex(e => t[t.length - 1](e)); }
  const sorter = s => (a, b) => { for (const [k, dir] of Object.entries(s)) { const g = d => { const v = cand(d, k).filter(x => !Array.isArray(x)); return v.length ? v.reduce((m, x) => (ord(x, m) < 0) === (dir > 0) ? x : m) : undefined; }, r = ord(g(a), g(b)); if (r) return r * dir; } return 0; };
  function update(d, u, f) {
    const ks = Object.keys(u); if (!ks.length || ks.some(k => k[0] !== '$')) err('An update needs an operator such as $set, $inc or $push'); const before = JSON.stringify(d);
    const P = k => { const ps = k.split('.'), i = ps.indexOf('$'); if (i >= 0) { const n = pos(d, f, ps.slice(0, i).join('.')); if (n < 0) err('The element targeted by $ was not found'); ps[i] = n; } return ps; };
    for (const [op, o] of Object.entries(u)) for (const [k, v] of Object.entries(o)) {
      if (k === '_id') err("Performing an update on the path '_id' would modify the immutable field '_id'"); const ps = P(k), cur = ps.reduce((x, p) => x == null ? undefined : x[p], d);
      if (op === '$set') put(d, ps, clone(v)); else if (op === '$unset') del(d, ps); else if (op === '$inc') { if (cur != null && typeof cur !== 'number') err('$inc works on numbers only'); put(d, ps, (cur || 0) + v); } else if (op === '$mul') put(d, ps, (cur || 0) * v);
      else if (op === '$push' || op === '$addToSet') { if (cur != null && !Array.isArray(cur)) err(`The field ${k} is not an array`); let a = cur ? [...cur] : []; const items = isO(v) && v.$each ? v.$each : [v]; items.forEach(x => { if (op === '$push' || !a.some(y => eq(y, x))) a.push(clone(x)); }); if (isO(v) && v.$sort) a.sort(sorter(v.$sort)); if (isO(v) && v.$slice !== undefined) a = v.$slice >= 0 ? a.slice(0, v.$slice) : a.slice(v.$slice); put(d, ps, a); }
      else if (op === '$pull') { if (Array.isArray(cur)) put(d, ps, cur.filter(e => !(isO(v) ? elem(e, v) : eq(e, v)))); } else if (op === '$rename') { if (cur !== undefined) { del(d, ps); put(d, v.split('.'), cur); } } else err(`Unknown update operator: ${op}`);
    }
    return JSON.stringify(d) !== before;
  }
  /* --- pipeline: returns the documents after each stage --- */
  function stages(docs, pipe, db) {
    if (!Array.isArray(pipe)) err('aggregate takes an array of stages: aggregate([ {…}, {…} ])'); let D = docs.map(clone); const T = [D];
    for (const s of pipe) {
      const ks = Object.keys(s); if (ks.length !== 1) err('Each stage has exactly one operator: { $match: … }'); const op = ks[0], a = s[op];
      if (op === '$match') D = D.filter(d => match(d, a)); else if (op === '$project') D = D.map(d => project(d, a, null, 1)); else if (op === '$addFields' || op === '$set') D = D.map(d => { const o = clone(d); Object.entries(a).forEach(([k, e]) => put(o, k.split('.'), clone(ex(e, d)))); return o; }); else if (op === '$unset') D = D.map(d => { const o = clone(d);[a].flat().forEach(k => del(o, k.split('.'))); return o; });
      else if (op === '$unwind') { const p = (typeof a === 'string' ? a : a.path); if (p[0] !== '$') err('The field name in $unwind starts with $'); const ps = p.slice(1).split('.'), keep = isO(a) && a.preserveNullAndEmptyArrays; D = D.flatMap(d => { const v = walk(d, ps); if (Array.isArray(v) && v.length) return v.map(e => { const o = clone(d); put(o, ps, clone(e)); return o; }); if (v == null || Array.isArray(v)) { if (!keep) return []; const o = clone(d); if (Array.isArray(v)) del(o, ps); return [o]; } return [d]; }); }
      else if (op === '$group') { if (!('_id' in a)) err('$group needs the _id field, which is the grouping key'); const G = new Map(); D.forEach(d => { const k = ex(a._id, d) ?? null, h = JSON.stringify(k); if (!G.has(h)) G.set(h, [k, []]); G.get(h)[1].push(d); }); D = [...G.values()].map(([k, ds]) => { const o = { _id: clone(k) }; Object.entries(a).forEach(([f, e]) => { if (f === '_id') return; if (!isO(e)) err(`The field ${f} in $group needs an accumulator such as { $sum: 1 }`); const acc = Object.keys(e)[0], V = acc === '$count' ? [] : ds.map(d => ex(e[acc], d)); o[f] = AGG[acc] ? AGG[acc](V.filter(x => !Array.isArray(x))) : acc === '$push' ? V.filter(x => x !== undefined) : acc === '$addToSet' ? V.reduce((s, x) => x === undefined || s.some(y => eq(x, y)) ? s : [...s, x], []) : acc === '$first' ? V[0] ?? null : acc === '$last' ? V[V.length - 1] ?? null : acc === '$count' ? ds.length : err(`Unknown accumulator: ${acc}`); }); return o; }); }
      else if (op === '$sort') D = [...D].sort(sorter(a)); else if (op === '$limit') D = D.slice(0, a); else if (op === '$skip') D = D.slice(a); else if (op === '$count') D = D.length ? [{ [a]: D.length }] : [];
      else if (op === '$lookup') D = D.map(d => { const v = walk(d, a.localField.split('.')), L = Array.isArray(v) ? v : [v]; return { ...d, [a.as]: (db[a.from] || []).filter(x => L.some(l => test(x, a.foreignField, l ?? null))).map(clone) }; });
      else if (op === '$sortByCount') D = stages(D, [{ $group: { _id: a, count: { $sum: 1 } } }, { $sort: { count: -1 } }], db).pop(); else err(`Unknown stage: ${op}`); T.push(D);
    }
    return T;
  }
  const fil = (f, m) => { if (f !== undefined && !isO(f)) err(`${m} takes an object { … }, not a bare value`); return f || {}; };
  /* runs one parsed command on db = { collection: [docs] } */
  function exec(c, db) {
    if (c.use) return { text: `switched to db ${c.use}` }; if (c.show) return { text: c.show === 'collections' ? Object.keys(db).filter(k => db[k].length || k).sort().join('\n') : c.show === 'dbs' ? 'shop' : err('show dbs or show collections') };
    const [[m, a], ...rest] = c.chain.length ? c.chain : err(`Add an operation after the collection name, for example db.${c.coll}.find()`); if (!c.coll) { if (m === 'dropDatabase') { Object.keys(db).forEach(k => delete db[k]); return { value: { ok: 1 } }; } if (m === 'createCollection') { db[a[0]] = db[a[0]] || []; return { value: { ok: 1 } }; } if (m === 'getName') return { text: 'shop' }; err(`db.${m} is not available here`); }
    const has = c.coll in db, D = db[c.coll] || [], ins = d => { if (!isO(d)) err('A document is an object between { }'); d = clone(d); if (d._id === undefined) d = { _id: 'ObjectId:' + oid(), ...d }; const C = db[c.coll] = db[c.coll] || []; if (C.some(x => eq(x._id, d._id))) err(`E11000 duplicate key error collection: shop.${c.coll} index: _id_ dup key: { _id: ${JSON.stringify(d._id)} }`); C.push(d); return d._id; };
    let docs; const end = v => { if (rest.length) err(`You cannot put .${rest[0][0]}() after ${m}`); return v; };
    switch (m) {
      case 'find': { const f = fil(a[0], 'find'); docs = D.filter(d => match(d, f)); let lim, sk = 0, so; for (const [n, x] of rest) { if (n === 'sort') so = x[0]; else if (n === 'limit') lim = x[0]; else if (n === 'skip') sk = x[0]; else if (n === 'count') return { value: docs.length }; else if (n !== 'toArray' && n !== 'pretty') err(`.${n}() is not recognised after find`); } if (so) docs = [...docs].sort(sorter(so)); docs = docs.slice(sk, lim ? sk + lim : undefined).map(d => project(d, a[1], f)); return { docs, missing: !has }; }
      case 'findOne': { const f = fil(a[0], 'findOne'), d = D.find(d => match(d, f)); return end({ value: d ? project(d, a[1], f) : null }); }
      case 'countDocuments': return end({ value: D.filter(d => match(d, fil(a[0], m))).length }); case 'estimatedDocumentCount': return end({ value: D.length });
      case 'distinct': { const o = []; D.filter(d => match(d, a[1])).forEach(d => cand(d, a[0]).filter(v => !Array.isArray(v)).forEach(v => { if (!o.some(x => eq(x, v))) o.push(v); })); return end({ value: o.sort(ord) }); }
      case 'insertOne': return end({ value: { acknowledged: true, insertedId: ins(a[0]) }, write: 1 }); case 'insertMany': { if (!Array.isArray(a[0])) err('insertMany takes an array: insertMany([ {…}, {…} ])'); return end({ value: { acknowledged: true, insertedIds: Object.fromEntries(a[0].map((d, i) => [i, ins(d)])) }, write: 1 }); }
      case 'updateOne': case 'updateMany': { const f = fil(a[0], m); if (!isO(a[1])) err(`${m} takes a filter and then an update`); let M = D.filter(d => match(d, f)); if (m === 'updateOne') M = M.slice(0, 1); let n = 0, up = null; M.forEach(d => { if (update(d, a[1], f)) n++; }); if (!M.length && a[2] && a[2].upsert) { const d = {}; Object.entries(f).forEach(([k, v]) => { if (!isO(v)) put(d, k.split('.'), v); }); update(d, a[1], f); up = ins(d); } return end({ value: { acknowledged: true, insertedId: up, matchedCount: M.length, modifiedCount: n, upsertedCount: up === null ? 0 : 1 }, write: 1 }); }
      case 'deleteOne': case 'deleteMany': { const f = fil(a[0], m), M = D.filter(d => match(d, f)).slice(0, m === 'deleteOne' ? 1 : undefined); db[c.coll] = D.filter(d => !M.includes(d)); return end({ value: { acknowledged: true, deletedCount: M.length }, write: 1 }); }
      case 'aggregate': { const T = stages(D, a[0], db); return end2({ docs: T[T.length - 1], trace: T.map(x => x.length), missing: !has }); }
      case 'createIndex': return end({ text: Object.entries(a[0]).map(([k, v]) => `${k}_${v}`).join('_') }); case 'drop': delete db[c.coll]; return end({ value: has, write: 1 });
      default: err(`The operation ${m} is not recognised here`);
    }
    function end2(v) { rest.forEach(([n]) => { if (n !== 'toArray') err(`You cannot put .${n}() after aggregate. Use a stage such as { $sort: … }`); }); return v; }
  }
  /* mongosh-like text */
  function show(v, ind = 0, w = 64) {
    if (v instanceof Date) return `ISODate("${v.toISOString().replace('.000', '')}")`; if (v === undefined) return 'undefined'; if (typeof v === 'number') return String(+v.toFixed(6)); if (typeof v === 'string') return v.startsWith('ObjectId:') ? `ObjectId("${v.slice(9)}")` : JSON.stringify(v); if (v === null || typeof v !== 'object') return String(v); if (v instanceof RegExp) return String(v);
    const A = Array.isArray(v), k = x => /^[A-Za-z_$][\w$]*$/.test(x) ? x : /^\d+$/.test(x) ? `'${x}'` : JSON.stringify(x), it = A ? v.map(x => [null, x]) : Object.entries(v); if (!it.length) return A ? '[]' : '{}'; const one = `${A ? '[' : '{'} ${it.map(([n, x]) => (n === null ? '' : k(n) + ': ') + show(x, 0, 1e9)).join(', ')} ${A ? ']' : '}'}`; if (one.length + ind <= w) return one;
    const p = ' '.repeat(ind + 2); return `${A ? '[' : '{'}\n${it.map(([n, x]) => p + (n === null ? '' : k(n) + ': ') + show(x, ind + 2, w)).join(',\n')}\n${' '.repeat(ind)}${A ? ']' : '}'}`;
  }
  return { parse, exec, match, stages, show, clone, ord, run(src, db) { const P = parse(src); if (!P.length) err('Write a command first'); let r; for (const c of P) r = exec(c, db); return r; } };
})();

/* ---------- course data ---------- */
const UNI = { S: [[1, 'Brahimi Amine', 'Computer Science'], [2, 'Haddad Sara', 'Mathematics'], [3, 'Mansouri Yacine', 'Computer Science'], [4, 'Bensaid Lina', 'Networks'], [5, 'Kaci Mourad', 'Mathematics']], C: [['C01', 'Advanced Databases', 5], ['C02', 'Algorithms', 4], ['C03', 'Distributed Systems', 5]], E: [[1, 'C01', 16], [2, 'C01', 12], [3, 'C01', 14], [1, 'C02', 15], [2, 'C02', 13], [5, 'C02', 9], [3, 'C03', 18], [4, 'C03', 12]] };
const TD2 = {
  Department: [['DepartmentID', 'DepartmentName'], [['D01', 'Computer Science'], ['D02', 'Mathematics'], ['D03', 'Physics'], ['D04', 'Electronics'], ['D05', 'Biology']]],
  Student: [['StudentID', 'FirstName', 'LastName', 'Age', 'DepartmentID'], [[101, 'Amine', 'Benali', 23, 'D01'], [102, 'Sara', 'Mansouri', 21, 'D01'], [103, 'Yacine', 'Haddad', 25, 'D02'], [104, 'Lina', 'Boudiaf', 22, 'D02'], [105, 'Karim', 'Saidi', 24, 'D03'], [106, 'Nadia', 'Amrani', 20, 'D01'], [107, 'Samir', 'Kaci', 27, 'D04'], [108, 'Meriem', 'Belkacem', 23, 'D03'], [109, 'Walid', 'Cherif', 19, 'D02'], [110, 'Ines', 'Rahmani', 26, 'D04']]],
  Course: [['CourseID', 'CourseName', 'Credits', 'DepartmentID'], [['DB01', 'Database Systems', 4, 'D01'], ['AI01', 'Artificial Intelligence', 5, 'D01'], ['AL01', 'Algorithms', 4, 'D01'], ['MA01', 'Linear Algebra', 3, 'D02'], ['ST01', 'Statistics', 4, 'D02'], ['PH01', 'Quantum Physics', 5, 'D03'], ['EL01', 'Digital Electronics', 3, 'D04'], ['DB02', 'Distributed Databases', 5, 'D01']]],
  Enrollment: [['StudentID', 'CourseID', 'AcademicYear', 'Semester', 'Grade'], [[101, 'DB01', '2024/2025', 'S1', 15], [101, 'AI01', '2024/2025', 'S1', 14], [101, 'AL01', '2024/2025', 'S2', 16], [101, 'DB01', '2025/2026', 'S1', 13], [102, 'DB01', '2024/2025', 'S1', 9], [102, 'AI01', '2024/2025', 'S1', 12], [102, 'AL01', '2024/2025', 'S2', 11], [103, 'MA01', '2024/2025', 'S1', 14], [103, 'ST01', '2024/2025', 'S2', 16], [105, 'PH01', '2024/2025', 'S1', 8], [105, 'DB01', '2024/2025', 'S2', 12], [106, 'DB01', '2024/2025', 'S1', 17], [106, 'AI01', '2024/2025', 'S1', 18], [106, 'AL01', '2024/2025', 'S2', 16], [106, 'DB02', '2025/2026', 'S1', 19], [108, 'PH01', '2024/2025', 'S1', 13], [108, 'MA01', '2024/2025', 'S2', 15], [110, 'EL01', '2024/2025', 'S1', 14], [110, 'ST01', '2024/2025', 'S2', 10], [103, 'DB01', '2025/2026', 'S1', 12]]]
};
const sqlScript = (() => {
  const q = v => typeof v === 'number' ? v : `'${String(v).replace(/'/g, "''")}'`, keys = { Department: 'PRIMARY KEY (DepartmentID)', Student: 'PRIMARY KEY (StudentID), FOREIGN KEY (DepartmentID) REFERENCES Department(DepartmentID)', Course: 'PRIMARY KEY (CourseID), FOREIGN KEY (DepartmentID) REFERENCES Department(DepartmentID)', Enrollment: 'PRIMARY KEY (StudentID, CourseID, AcademicYear, Semester), FOREIGN KEY (StudentID) REFERENCES Student(StudentID), FOREIGN KEY (CourseID) REFERENCES Course(CourseID)' };
  const ty = c => /^(StudentID|Age|Credits)$/.test(c) ? 'INT NOT NULL' : c === 'Grade' ? 'DECIMAL(4,1)' : 'VARCHAR(100) NOT NULL';
  return 'PRAGMA foreign_keys = ON;\n' + Object.entries(TD2).map(([t, [c, r]]) => `CREATE TABLE ${t} (${c.map(x => x + ' ' + ty(x)).join(', ')}, ${keys[t]});\nINSERT INTO ${t} VALUES ${r.map(x => `(${x.map(q).join(', ')})`).join(', ')};`).join('\n');
})();
/* TP1 gives two schemas without data: these rows are samples written for this page */
const TP1U = `CREATE TABLE Student (StudentID INT PRIMARY KEY, FirstName VARCHAR(50), LastName VARCHAR(50), Department VARCHAR(50), EnrollmentYear INT);
CREATE TABLE Course (CourseID INT PRIMARY KEY, CourseName VARCHAR(100), Credits INT);
CREATE TABLE Enrollment (StudentID INT REFERENCES Student, CourseID INT REFERENCES Course, AcademicYear INT, Grade DECIMAL(4,2), PRIMARY KEY (StudentID, CourseID, AcademicYear));
INSERT INTO Student VALUES (1,'Amina','Benali','Computer Science',2023),(2,'Karim','Saidi','Mathematics',2022),(3,'Lina','Haddad','Computer Science',2024),(4,'Omar','Kaci','Physics',2021),(5,'Sara','Mansouri','Computer Science',2022),(6,'Walid','Cherif','Mathematics',2024);
INSERT INTO Course VALUES (10,'Databases',5),(11,'Algorithms',4),(12,'English',2),(13,'Statistics',3),(14,'Networks',6);
INSERT INTO Enrollment VALUES (1,10,2024,16),(1,11,2024,15),(2,13,2023,11),(2,10,2024,9.5),(3,10,2025,17.5),(3,12,2025,14),(4,13,2022,8),(5,11,2023,15),(5,14,2024,12);`;
const TP1B = `CREATE TABLE Customer (CustomerID INT PRIMARY KEY, FirstName VARCHAR(50), LastName VARCHAR(50), City VARCHAR(50));
CREATE TABLE Book (BookID INT PRIMARY KEY, Title VARCHAR(100), Author VARCHAR(80), Price INT, Category VARCHAR(40));
CREATE TABLE Orders (OrderID INT PRIMARY KEY, CustomerID INT REFERENCES Customer, OrderDate DATE, TotalAmount INT);
INSERT INTO Customer VALUES (1,'Yacine','Meziane','Algiers'),(2,'Nour','Benali','Oran'),(3,'Samir','Ouali','Algiers'),(4,'Ines','Rahmani','Setif');
INSERT INTO Book VALUES (1,'SQL Basics','A. Karim',1200,'Database'),(2,'Clean Code','R. Martin',3500,'Programming'),(3,'NoSQL Guide','P. Sadalage',3000,'Database'),(4,'Linear Algebra','G. Strang',2800,'Mathematics'),(5,'Pocket Python','M. Lutz',900,'Programming');
INSERT INTO Orders VALUES (100,1,'2024-12-20',1200),(101,1,'2025-02-10',4200),(102,3,'2025-01-01',900),(103,4,'2025-06-05',3000);`;
const SHOP = () => {
  const c = (_id, name, email, street, city, zipCode) => ({ _id, name, email: email + '@example.com', address: { street, city, zipCode } }), p = (_id, name, category, price, stock) => ({ _id, name, category, price, stock }), N = { 301: 'Wireless mouse', 302: 'USB-C cable 1 m', 303: 'Mechanical keyboard', 304: '27-inch monitor', 305: 'Laptop 14-inch', 306: 'External SSD 1 TB', 307: 'Webcam HD', 308: 'Laptop stand' }, o = (_id, customerId, date, status, L) => ({ _id, customerId, date: new Date(date), status, lines: L.map(([productId, quantity, unitPrice]) => ({ productId, name: N[productId], quantity, unitPrice })) });
  return {
    customers: [c(1, 'Amine Belkacem', 'amine.belkacem', '12 rue Didouche Mourad', "M'Sila", '28000'), c(2, 'Sara Haddad', 'sara.haddad', '4 boulevard Zighoud Youcef', 'Algiers', '16000'), c(3, 'Yacine Meziane', 'yacine.meziane', '27 cite 1000 logements', 'Setif', '19000'), c(4, 'Lina Ouali', 'lina.ouali', '8 rue Ibn Khaldoun', "M'Sila", '28000'), c(5, 'Karim Mansouri', 'karim.mansouri', "15 rue Larbi Ben M'hidi", 'Oran', '31000'), c(6, 'Nour Benali', 'nour.benali', '3 rue Hassiba Ben Bouali', 'Algiers', '16000')],
    products: [p(301, N[301], 'accessories', 2500, 140), p(302, N[302], 'accessories', 600, 500), p(303, N[303], 'accessories', 9500, 35), p(304, N[304], 'screens', 42000, 12), p(305, N[305], 'computers', 135000, 8), p(306, N[306], 'storage', 16000, 0), p(307, N[307], 'accessories', 6500, 25), p(308, N[308], 'accessories', 3800, 60)],
    orders: [o(1001, 1, '2026-09-05T10:00:00Z', 'delivered', [[301, 2, 2400], [302, 1, 600]]), o(1002, 2, '2026-09-18T14:30:00Z', 'delivered', [[305, 1, 132000]]), o(1003, 1, '2026-10-02T09:15:00Z', 'shipped', [[304, 1, 42000], [302, 2, 600]]), o(1004, 3, '2026-10-07T16:45:00Z', 'delivered', [[303, 1, 9500], [301, 1, 2500]]), o(1005, 4, '2026-10-15T11:20:00Z', 'cancelled', [[306, 1, 16000]]), o(1006, 2, '2026-10-21T08:50:00Z', 'shipped', [[307, 2, 6500], [308, 1, 3800]])]
  };
};
const STUD = [{ _id: 101, firstName: 'Sara', department: { id: 1, name: 'Computer Science' }, enrollments: [{ courseId: 'DB01', grade: 15 }, { courseId: 'AI01', grade: null }] }, { _id: 102, firstName: 'Amine', department: { id: 2, name: 'Mathematics' }, enrollments: [{ courseId: 'AN01', grade: 8 }] }, { _id: 103, firstName: 'Lina', department: { id: 1, name: 'Computer Science' }, enrollments: [] }, { _id: 104, firstName: 'Karim', department: { id: 1, name: 'Computer Science' }, enrollments: [{ courseId: 'DB01', grade: 12 }, { courseId: 'AI01', grade: 16 }] }];
if (typeof module !== 'undefined') module.exports = { Mongo, UNI, TD2, sqlScript, SHOP, STUD, TP1U, TP1B };
