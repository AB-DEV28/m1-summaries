'use strict';
{
  const CH = [
    ['Python basics', 'Line-by-line code tracer, slicing, functions, errors'],
    ['Pandas', 'loc and iloc, masks, groupby in 3D, missing values'],
    ['NumPy', 'broadcasting and axis in 3D, view or copy'],
    ['Files and databases', 'Paths, CSV and its encoding, JSON, SQLite'],
    ['Plots', 'Which plot for which question, and the same data in 3D'],
    ['Text processing', 'A regex lab, .str, and documents as arrows in 3D'],
    ['Object-oriented programming', 'Objects in memory, property, method lookup'],
    ['Modules and packages', 'What happens on import, and the isolated environment']
  ];
  const SHORT = ['Basics', 'Pandas', 'NumPy', 'Files', 'Plots', 'Text', 'OOP', 'Packages'];
  const MORE = [['labo', 'Lab'], ['project', 'Project']];
  /* o: options + a: index of the right one, n: number + t: tolerance, or s: exact text */
  const Q = {
    1: [
      { q: 'What is `17 % 5`?', n: 2, t: 0, y: '17 = 5 × 3 + 2.' },
      { q: 'What is `-17 // 5`?', n: -4, t: 0, y: 'Integer division rounds down: -3.4 becomes -4.' },
      { q: '`a = [1, 2]` then `b = a` then `b.append(3)`. What does `print(a)` print?', o: ['[1, 2]', '[1, 2, 3]', 'Error'], a: 1, y: 'Both names point to the same list. To copy it: `a.copy()`.' },
      { q: 'What is the result of `"18" + 4`?', o: ['22', '"184"', 'TypeError'], a: 2, y: 'Python does not guess. Write `int("18") + 4`.' },
      { q: 'How many elements are in `[10, 20, 30, 40, 50][1:4]`?', n: 3, t: 0, y: 'Indexes 1, 2 and 3. The end is not included.' },
      { q: 'Which part always runs, whether an error happens or not?', o: ['else', 'except', 'finally'], a: 2, y: 'else runs only when there is no error.' }
    ],
    2: [
      { q: 'How many rows does `df.loc[1:4]` return if the index goes from 0 to 7?', n: 4, t: 0, y: 'loc includes the end: 1, 2, 3 and 4.' },
      { q: 'And how many rows does `df.iloc[1:4]` return?', n: 3, t: 0, y: 'iloc works like Python slices: 1, 2 and 3.' },
      { q: 'Which is the correct way to write two conditions?', o: ['df[df.a > 3 and df.b < 5]', 'df[(df.a > 3) & (df.b < 5)]', 'df[df.a > 3 & df.b < 5]'], a: 1, y: 'and does not work on a whole column, and & has higher precedence than comparisons, so the parentheses are required.' },
      { q: 'Sheet 2: what is the mean score of group A (78, 92, 65 and 88)?', n: 80.75, t: .001, y: '323 / 4 = 80.75.' },
      { q: 'A column holds 78, None, 65 and 84. What is its type in Pandas?', o: ['int64', 'float64', 'str'], a: 1, y: 'The missing value becomes NaN, which is a float, so the whole column is converted.' },
      { q: 'What does `index=False` do in to_csv?', o: ['It removes the first row', 'It does not write the row names to the file', 'It does not write the column names'], a: 1, y: 'Without it, an extra column named Unnamed: 0 appears when you read the file back.' }
    ],
    3: [
      { q: 'What is the shape of the sum of two arrays with shapes `(2, 1)` and `(1, 3)`?', o: ['(2, 3)', '(3, 2)', 'Error'], a: 0, y: 'Every dimension of length 1 stretches to match the other.' },
      { q: 'Can we add `(3, 2)` and `(3,)`?', o: ['Yes', 'No'], a: 1, y: 'We compare from the right: 2 with 3, they differ and neither is 1.' },
      { q: 'An array has shape `(3, 2)`. How many values are in `m.mean(axis=0)`?', n: 2, t: 0, y: 'Axis 0 (the rows) disappears, and two columns remain.' },
      { q: '`v = a[1:3]` then `v[0] = 99`. Does a change?', o: ['Yes, a slice is a view', 'No, a slice is a copy'], a: 0, y: 'But `a[[1, 2]]` is a copy.' },
      { q: 'In `np.arange(12).reshape(2, -1)`, how many columns are there?', n: 6, t: 0, y: '12 / 2 = 6. And -1 means “work it out”.' },
      { q: 'What is `np.where(np.array([55, 72]) >= 60, "pass", "retry")`?', o: ["['pass' 'retry']", "['retry' 'pass']", '72'], a: 1, y: '55 is less than 60, so it takes the second value.' }
    ],
    4: [
      { q: 'Where does a relative path start?', o: ['From the folder of the code file', 'From the run folder (cwd)', 'From the desktop'], a: 1, y: 'Print `Path.cwd()` to find out.' },
      { q: 'After `json.load`, what is the type of `true`?', o: ['str', 'bool', 'int'], a: 1, y: 'It becomes True in Python.' },
      { q: 'With `csv.DictReader`, what is the type of the value 18.4?', o: ['float', 'str'], a: 1, y: 'The csv module does not guess types. Use `float(...)` or Pandas.' },
      { q: 'What does `with connection:` do if an error happens inside it?', o: ['commit', 'rollback', 'It closes the connection'], a: 1, y: 'And it does not close the connection in either case.' },
      { q: 'Why do we write `?` instead of an f-string?', o: ['Because it is shorter', 'So that the value is never read as SQL commands', 'Because SQLite does not accept text'], a: 1, y: 'It also solves the problem of names that contain a quote.' },
      { q: 'Sheet 4: what is the mean of the readings 18.4, 19.1 and 20.0? (two decimal places)', n: 19.17, t: .006, y: '57.5 / 3 = 19.1667.' }
    ],
    5: [
      { q: 'Which plot shows how visitors change over the days?', o: ['line', 'histogram', 'box'], a: 0, y: 'The horizontal axis has a time order.' },
      { q: 'What does `sns.barplot` show by default?', o: ['The count of values', 'The mean', 'The sum'], a: 1, y: 'With a confidence interval. For counts: countplot.' },
      { q: 'North revenue: 80, 95, 90 and 120. What is the mean?', n: 96.25, t: .001, y: '385 / 4 = 96.25.' },
      { q: 'In `fig, axes = plt.subplots(2, 2)`, how do we reach the top-right plot?', o: ['axes[1]', 'axes[0, 1]', 'axes[1, 0]'], a: 1, y: 'Row first, then column.' },
      { q: 'When do we call savefig?', o: ['Before show', 'After show'], a: 0, y: 'After show, a blank page may be saved.' },
      { q: 'North revenue: what is the median of the values 80, 95, 90 and 120?', n: 92.5, t: .001, y: 'Sorted: 80, 90, 95 and 120. The median is (90 + 95) / 2.' }
    ],
    6: [
      { q: 'What does `"abc".find("z")` return?', n: -1, t: 0, y: 'And it is not an error. It is the `index` method that raises an error.' },
      { q: 'How many results does `re.findall(r"sensor-\\d{2}", "sensor-07 sensor-12 sensor-A3")` return?', n: 2, t: 0, y: 'sensor-A3 does not match because A is not a digit.' },
      { q: 'Which function checks the whole text?', o: ['search', 'findall', 'fullmatch'], a: 2, y: 'search is satisfied with a match anywhere.' },
      { q: 'Why do we write `if match` before `match.group()`?', o: ['For speed', 'Because search may return None'], a: 1, y: 'None has no group, so you get an AttributeError.' },
      { q: 'The documents: warm day, warm sunny day, cold night. How many words are in the vocabulary?', n: 5, t: 0, y: 'cold, day, night, sunny and warm.' },
      { q: 'In TF-IDF, which word has the larger weight in the second document?', o: ['warm', 'sunny', 'day'], a: 1, y: 'It appears in one document only: 0.681 versus 0.518.' }
    ],
    7: [
      { q: 'When is `__init__` called?', o: ['When the class is defined', 'When an object is created', 'On print'], a: 1, y: 'Every `Sensor("North")` calls it.' },
      { q: 'Where do we put the list so that each object has its own?', o: ['In the class body', 'In __init__ with self'], a: 1, y: 'In the class body, all objects share it.' },
      { q: 'Experiment holds a Sensor. What is this relationship?', o: ['inheritance', 'composition'], a: 1, y: 'A “has a” relationship.' },
      { q: 'What does `super().__init__(name)` do?', o: ['It creates a second object', 'It runs the parent’s initialisation on the same object'], a: 1, y: 'So the shared setup code stays in one place.' },
      { q: 'What is the lowest temperature that Reading accepts?', n: -273.15, t: .001, y: 'The condition is `value < -273.15`, so that exact value is accepted.' },
      { q: 'An object with no common parent works in the loop because it has describe. What is this called?', o: ['override', 'duck typing', 'property'], a: 1, y: 'What matters is what it can do, not its type.' }
    ],
    8: [
      { q: 'We imported the same module twice. How many times does its code run?', n: 1, t: 0, y: 'The second time comes from sys.modules.' },
      { q: 'What is the value of `__name__` in the file you ran directly?', s: '__main__', y: 'On import it is the module name instead.' },
      { q: 'In labtools/analysis/summary.py, where does `..cleaning` point?', o: ['labtools/cleaning.py', 'labtools/analysis/cleaning.py'], a: 0, y: 'One dot is the current package, two dots are the parent.' },
      { q: 'Which file makes a folder a regular package?', o: ['main.py', '__init__.py', 'setup.py'], a: 1, y: 'It is also useful for exposing the package interface.' },
      { q: 'Why `python -m pip` instead of `pip`?', o: ['It is faster', 'So it installs into the Python you actually run'], a: 1, y: 'pip may belong to a different installation.' },
      { q: 'Which command installs everything listed in requirements.txt?', o: ['pip freeze', 'pip install -r requirements.txt', 'pip show'], a: 1, y: 'freeze writes the list, and install -r reads it.' }
    ]
  };
  const KEY = 'pyds-sim-quiz-v1'; let S = {}; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  /* accepts 0.75, 0,75 and 3/4 */
  const value = v => { const [a, b] = String(v).replace(/,/g, '.').replace('%', '').replace('−', '-').split('/').map(parseFloat); return b === undefined ? a : a / b; };
  const right = c => Q[c].filter((q, i) => S[c + '-' + i] && S[c + '-' + i].ok).length;
  const bidi = s => s.replace(/`([^`]+)`/g, (m, c) => `<code>${esc(c)}</code>`).split(/(<code>.*?<\/code>)/).map((p, i) => i % 2 ? p : p.replace(/(?!)/g, m => `<bdi dir="ltr">${m}</bdi>`)).join('');

  const toc = () => { $('#toc').innerHTML = CH.map(([t, d], i) => `<a href="#ch${i + 1}"><b>${i + 1}</b><strong>${t}</strong><em>${num(`${right(i + 1)}/${Q[i + 1].length}`)}</em><small>${d}</small></a>`).join(''); };
  $('#nav').innerHTML = `<a href="#home">Home</a>` + SHORT.map((t, i) => `<a href="#ch${i + 1}">${i + 1}. ${t}</a>`).join('') + MORE.map(([k, t]) => `<a href="#${k}">${t}</a>`).join('');

  function quiz(host) {
    const c = +host.dataset.quiz;
    host.innerHTML = `<h2>Test yourself</h2><p class="score" aria-live="polite"></p><ol>${Q[c].map((q, i) => `<li data-i="${i}"><p>${bidi(q.q)}</p><div class="opts">${q.o ? q.o.map((o, k) => `<button type="button" data-k="${k}">${/`|<\/?(?:b|i|bdi|code|br|em|strong)\b/.test(o) ? bidi(o) : ltr(esc(o))}</button>`).join('') : `<input id="q${c}-${i}" dir="ltr" inputmode="decimal" autocomplete="off" aria-label="Your answer" placeholder="…"><button type="button" class="go">Check</button>`}</div><div class="why" aria-live="polite"></div></li>`).join('')}</ol><div class="pager">${c > 1 ? `<a href="#ch${c - 1}">Previous: ${CH[c - 2][0]}</a>` : '<span></span>'}${c < CH.length ? `<a href="#ch${c + 1}">Next: ${CH[c][0]}</a>` : '<a href="#labo">Go to the lab</a>'}</div>`;
    const show = (li, i) => { const q = Q[c][i], s = S[c + '-' + i]; if (!s) return; if (q.o) $$('button', li).forEach((b, k) => { b.className = k === s.v ? (s.ok ? 'ok' : 'no') : ''; }); else $('input', li).value = s.v; $('.why', li).innerHTML = (s.ok ? '<b>Correct.</b> ' : '<b>Not yet.</b> ') + (s.ok ? bidi(q.y) : q.o ? 'Try another option.' : 'Work it out again, or <button type="button" data-sol>show me the solution</button>'); };
    const score = () => { $('.score', host).innerHTML = `You got ${num(right(c), 0)} out of ${num(Q[c].length, 0)} right. Type only the number, for example <bdi dir="ltr">80.75</bdi>.`; };
    const answer = (li, v) => { const i = +li.dataset.i, q = Q[c][i]; S[c + '-' + i] = q.o ? { v, ok: v === q.a } : q.s ? { v, ok: v.replace(/\s/g, '') === q.s } : { v, ok: Math.abs(value(v) - q.n) <= q.t + 1e-9 }; save(); show(li, i); score(); toc(); };
    host.onclick = e => { const b = e.target.closest('button'); if (!b) return; const li = b.closest('li'); if ('sol' in b.dataset) $('.why', li).innerHTML = bidi(Q[c][li.dataset.i].y); else if (b.dataset.k) answer(li, +b.dataset.k); else if ($('input', li).value.trim()) answer(li, $('input', li).value.trim()); };
    host.onkeydown = e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.value.trim()) answer(e.target.closest('li'), e.target.value.trim()); };
    $$('li', host).forEach((li, i) => show(li, i)); score();
  }

  /* program listings with a copy button */
  $$('[data-code]').forEach(e => { const lab = e.dataset.only || 'Copy the code'; e.innerHTML = `${e.dataset.only ? '' : `<pre>${esc(CODE[e.dataset.code])}</pre>`}<button type="button" class="copy">${lab}</button>`; const b = $('button', e); b.onclick = () => navigator.clipboard.writeText(CODE[e.dataset.code]).then(() => { b.textContent = 'Copied'; }, () => { b.textContent = 'Select the code and copy it manually'; }).then(() => setTimeout(() => { b.textContent = lab; }, 1800)); });

  /* fill data-l on stacked tables for phones */
  $$('.stack').forEach(t => { const h = $$('thead th', t).map(x => x.textContent); $$('tbody tr', t).forEach(r => [...r.cells].forEach((c, i) => { c.dataset.l = h[i] || ''; })); });

  const ready = new Set();
  function open(id) {
    const v = document.getElementById(id); if (ready.has(id)) return; ready.add(id);
    if (window.katex) $$('.m', v).forEach(e => { const s = e.textContent; try { katex.render(s, e, { displayMode: e.tagName === 'DIV', throwOnError: false }); } catch (x) { e.textContent = s; } });
    $$('[data-quiz]', v).forEach(quiz);
    /* build each simulation shortly before it scrolls into view */
    const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); const n = e.target.dataset.sim; try { SIM[n](e.target); } catch (x) { console.error(n, x); e.target.innerHTML = '<p class="no3d">This simulation could not run. Refresh the page or try another browser.</p>'; } }), { rootMargin: '500px' });
    $$('.sim', v).forEach(s => io.observe(s));
  }
  function route(first) {
    const h = location.hash.slice(1), el = h && document.getElementById(h), id = el ? (el.classList.contains('view') ? h : (el.closest('.view') || {}).id) || 'home' : 'home';
    $$('.view').forEach(v => { v.hidden = v.id !== id; });
    $$('#nav a').forEach(a => { const on = a.getAttribute('href') === '#' + id; on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); if (on) { const n = $('#nav'), r = a.getBoundingClientRect(), q = n.getBoundingClientRect(); n.scrollLeft += r.left - q.left - (q.width - r.width) / 2; } });
    open(id); if (el && !el.classList.contains('view')) el.scrollIntoView(); else if (first !== true) scrollTo(0, 0);
  }
  toc(); addEventListener('hashchange', route); route(true);
  if (document.fonts) document.fonts.ready.then(() => onTheme.forEach(f => f()));
}
