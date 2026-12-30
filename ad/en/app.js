'use strict';
const CODE = {
  td1: 'import pandas as pd\nimport matplotlib.pyplot as plt\n\nresponse_times = pd.Series([120, 135, 128, 140, 132, 125, 145, 138, 130, 300])\nprint(response_times.mean(), response_times.median())\nprint(response_times.mode().tolist())        # every value: no single mode\nprint(response_times.var(), response_times.std())   # n - 1\n\nq1, q3 = response_times.quantile([0.25, 0.75])\niqr = q3 - q1\nlow, high = q1 - 1.5 * iqr, q3 + 1.5 * iqr\nprint(q1, q3, iqr)\nprint(response_times[(response_times < low) | (response_times > high)])\nprint(response_times.skew(), response_times.kurt())   # excess kurtosis\n\nfig, axes = plt.subplots(1, 2, figsize=(9, 4))\naxes[0].hist(response_times, bins=8)\naxes[0].set(title="Response times", xlabel="ms", ylabel="Count")\naxes[1].boxplot(response_times)\naxes[1].set(title="Box plot", ylabel="ms")\nplt.show()',
  pca: 'import numpy as np\nimport matplotlib.pyplot as plt\n\nnames = ["Price", "Power", "Weight", "Consumption"]\ncars = [f"C{i}" for i in range(1, 9)]\nX = np.array([[12, 70, 950, 5.0], [16, 90, 1100, 5.6], [24, 120, 1350, 6.5],\n              [38, 150, 1900, 9.5], [28, 110, 2000, 9.0], [55, 280, 1300, 10.5],\n              [70, 250, 1850, 10.0], [30, 100, 1300, 3.8]])\n\nZ = (X - X.mean(axis=0)) / X.std(axis=0)      # divisor n, as in TD3\nR = Z.T @ Z / len(Z)\nvalues, vectors = np.linalg.eigh(R)\norder = np.argsort(values)[::-1]\nvalues, vectors = values[order], vectors[:, order]\nF = Z @ vectors\ncorr = vectors * np.sqrt(values)\nprint(values, 100 * values / values.sum())\n\nfig, axes = plt.subplots(1, 3, figsize=(15, 5))\naxes[0].plot(range(1, 5), values, marker="o")          # scree plot\naxes[0].axhline(1, linestyle="--")\naxes[0].set(title="Scree plot", xlabel="Axis", ylabel="Eigenvalue")\naxes[1].add_patch(plt.Circle((0, 0), 1, fill=False))   # correlation circle\nfor name, (x, y) in zip(names, corr[:, :2]):\n    axes[1].arrow(0, 0, x, y, head_width=0.03)\n    axes[1].annotate(name, (x, y))\naxes[1].set(title="Correlation circle", xlim=(-1.1, 1.1), ylim=(-1.1, 1.1), aspect="equal")\naxes[2].scatter(F[:, 0], F[:, 1])                      # individuals\nfor name, (x, y) in zip(cars, F[:, :2]):\n    axes[2].annotate(name, (x, y))\naxes[2].set(title="Individuals", xlabel="Axis 1", ylabel="Axis 2")\nplt.show()',
  ca: 'import numpy as np\n\nN = np.array([[60, 10, 30], [15, 55, 10], [20, 30, 30], [25, 15, 20]], dtype=float)\nP = N / N.sum()\nr, c = P.sum(axis=1), P.sum(axis=0)\nS = (P - np.outer(r, c)) / np.sqrt(np.outer(r, c))\nU, sigma, Vt = np.linalg.svd(S, full_matrices=False)\nk = min(N.shape) - 1\nvalues = sigma[:k] ** 2\nF = U[:, :k] * sigma[:k] / np.sqrt(r)[:, None]\nG = Vt.T[:, :k] * sigma[:k] / np.sqrt(c)[:, None]\n\nprint("chi2:", N.sum() * values.sum(), "inertia:", values.sum())\nprint("eigenvalues:", values, 100 * values / values.sum())\nprint("rows:", F.round(3), "columns:", G.round(3), sep="\\n")\nprint("row contributions %:", (100 * r[:, None] * F ** 2 / values).round(1), sep="\\n")'
};
{
  const CH = [
    ['Types and choosing a method', 'nominal or ratio? And the decision board'],
    ['Descriptive statistics', 'Mean and median, n − 1, outliers, all of TD1'],
    ['Correlation', 'Pearson, Spearman, Kendall, and significance'],
    ['χ² test', 'Observed vs expected in 3D, and Cramér V'],
    ['ANOVA', 'Between and within groups, and Tukey'],
    ['Regression', 'Least squares in 3D, and VIF'],
    ['PCA', 'A rotating axis, a cloud being projected, and the correlation circle'],
    ['CA', 'Row profiles in a triangle, and the map'],
    ['MCA and FAMD', 'Burt table, Benzécri correction, and mixed data']
  ];
  const SHORT = ['Types', 'Descriptive', 'Correlation', 'χ²', 'ANOVA', 'Regression', 'PCA', 'CA', 'MCA/FAMD'];
  const MORE = [['solver', 'Solver'], ['train', 'Practice']];
  /* o: options + a: index of the right one, n: number + t: tolerance, or s: exact text */
  const Q = {
    1: [
      { q: 'What type is a postal code?', o: ['Discrete quantitative', 'nominal', 'ordinal'], a: 1, y: 'A number in form, a name in meaning.' },
      { q: 'A Likert scale from 1 to 5 is', o: ['ordinal', 'ratio', 'nominal'], a: 0, y: 'Ordered, and the distances are not guaranteed to be equal.' },
      { q: 'Why is 20°C not twice 10°C?', o: ['Because it is ordinal', 'There is no true zero', 'Measurement error'], a: 1, y: 'An interval scale: differences are meaningful, ratios are not.' },
      { q: 'A contingency table of two qualitative variables. Which test?', o: ['Pearson', 'χ²', 'ANOVA'], a: 1, y: 'Counts in cells: χ², then CA to describe the association.' },
      { q: '“Which decision should we take?” is an analysis of type', o: ['descriptive', 'diagnostic', 'prescriptive'], a: 2, y: 'Descriptive: what happened. Diagnostic: why.' },
      { q: 'On which data do we compute the mean used by the scaler?', o: ['On all the data', 'On the training set only', 'On the test set only'], a: 1, y: 'Otherwise information from the test set leaks into the model.' }
    ],
    2: [
      { q: 'TD1 Ex 1: what is the median?', n: 19, t: 0, y: 'The two middle values are 18 and 20.' },
      { q: 'TD1 Ex 2: what is the CV in percent? (two decimals)', n: 22.59, t: .02, y: '3.1623 / 14 = 22.59%.' },
      { q: 'TD1 Ex 3: what is the upper outlier limit?', n: 30.5, t: 0, y: '20 + 1.5 × 7 = 30.5.' },
      { q: 'The mean is much larger than the median. The skewness is most likely', o: ['Positive', 'Negative', 'Zero'], a: 0, y: 'A right tail pulls the mean.' },
      { q: 'Why do we divide by n − 1?', o: ['To make the calculation easier', 'Because dividing by n underestimates on average', 'Because there is one value fewer'], a: 1, y: 'The mean is computed from the same sample, so the values are closer to it than they should be.' },
      { q: 'TD1 Ex 6: what is Cov(x, y) with weights 1/7? (3 decimals)', n: 1.143, t: .002, y: '8 / 7.' }
    ],
    3: [
      { q: 'TD2 Ex 2: what is Σd²?', n: 10, t: 0, y: 'Ten differences, each equal to 1 or −1.' },
      { q: 'The relation Y = X² on an interval symmetric around 0. What is r?', n: 0, t: .001, y: 'A perfect relation, but not a linear one.' },
      { q: 'r = 0.80. What % of the variance does the line explain?', n: 64, t: .01, y: 'R² = 0.64.' },
      { q: 'The data are ranks or contain an outlier. We prefer', o: ['Pearson', 'Spearman'], a: 1, y: 'An outlier only affects its own rank.' },
      { q: 'Lecture example: r = 0.90 and n = 5. What is t?', n: 3.58, t: .02, y: '0.9 × √(3/0.19).' },
      { q: 'p = 0.03 means', o: ['The probability that H₀ is true is 3%', 'The probability of a result this extreme, if H₀ were true, is 3%', 'The relation is strong'], a: 1, y: 'And it says nothing about the strength of the relation.' }
    ],
    4: [
      { q: 'A 3 × 2 table. What is df?', n: 2, t: 0, y: '(3−1)(2−1).' },
      { q: 'Row total 60, column total 70, grand total 120. What is E?', n: 35, t: 0, y: '60 × 70 / 120.' },
      { q: 'TD2 S.Ex 3: p = 0.0516. What is the decision at 5%?', o: ['We reject H₀', 'We do not reject H₀', 'We have proved independence'], a: 1, y: 'Failing to reject is not a proof.' },
      { q: 'We multiplied every cell by 10. What happens to V?', o: ['It becomes 10 times larger', 'It does not change', 'It decreases'], a: 1, y: 'It is χ² that becomes 10 times larger.' },
      { q: 'TD2 Ex 3: what is Cramér V? (two decimals)', n: .41, t: .006, y: '√(30/180) = 0.408.' },
      { q: 'Small expected counts in a 2 × 2 table. The alternative is', o: ['Fisher', 'Tukey', 'Welch'], a: 0, y: 'An exact test that does not rely on an approximation.' }
    ],
    5: [
      { q: 'Lecture example: SSB = 14 and SSW = 6, with 3 groups of 3. What is F?', n: 7, t: 0, y: '(14/2) / (6/6).' },
      { q: 'And what is η² in the same example?', n: .7, t: .001, y: '14 / 20.' },
      { q: 'The ANOVA is significant. Are all the means different?', o: ['Yes', 'Not necessarily'], a: 1, y: 'One different mean is enough. We need Tukey.' },
      { q: 'Risk of a false alarm with 3 t-tests at 5% (in percent)', n: 14.3, t: .3, y: '1 − 0.95³ = 14.3%.' },
      { q: 'Unequal variances. We use', o: ['Welch ANOVA', 'χ²', 'Pearson'], a: 0, y: 'Then Games–Howell for the comparisons.' },
      { q: 'Slides example (A, B and C): what is the correct F?', n: 89.33, t: .05, y: 'SSW = 84.4, not 123.2 as on the slide.' }
    ],
    6: [
      { q: 'TD2 Ex 5: Sxy = 204 and Sxx = 42. What is the slope? (3 decimals)', n: 4.857, t: .002, y: '34/7.' },
      { q: 'TD2 Ex 5: the prediction at X = 10? (two decimals)', n: 58.86, t: .02, y: 'And it is outside the observed range.' },
      { q: 'The OLS line always passes through', o: ['The origin', 'The point of means', 'The first point'], a: 1, y: 'Because b₀ = ȳ − b₁x̄.' },
      { q: 'We added a useless variable. What happens to R²?', o: ['It decreases', 'It never decreases', 'It becomes negative'], a: 1, y: 'That is why we use the adjusted R².' },
      { q: 'R²ⱼ = 0.9. What is VIF?', n: 10, t: .01, y: '1 / 0.1.' },
      { q: 'TD2 Ex 6: why is the age coefficient negative?', o: ['Age shortens the stay', 'multicollinearity', 'An error in the data'], a: 1, y: 'VIF = 34, and the coefficient is not significant.' }
    ],
    7: [
      { q: 'Standardized PCA on 4 variables. What is the sum of the λ?', n: 4, t: 0, y: 'The trace of R is p.' },
      { q: 'TD3 S.Ex 2: r = 0.9872. What % goes to axis 1? (two decimals)', n: 99.36, t: .02, y: '1.9872 / 2.' },
      { q: 'Student C: cos² on the plane is 0.56. So the student', o: ['Built the axis', 'Has a position on the map that cannot be trusted', 'Is an outlier'], a: 1, y: 'The student is also close to the origin.' },
      { q: 'Cars without standardization: 96.6% on axis 1. Is that better?', o: ['Yes, the percentage is higher', 'No, the axis is just the weight in kilograms'], a: 1, y: 'The unit of measurement made the decision.' },
      { q: 'TD3 Ex 1: what is the contribution of student E to axis 1, in percent?', n: 40.8, t: .2, y: '100 × 2.67² / (6 × 2.909).' },
      { q: 'The signs of your axis are the opposite of your classmate’s', o: ['One of you is wrong', 'Both solutions are correct'], a: 1, y: 'v and −v are eigenvectors for the same λ.' }
    ],
    8: [
      { q: 'TD3 Ex 3: χ² = 81.305 and n = 320. What is the total inertia? (3 decimals)', n: .254, t: .001, y: '81.305 / 320.' },
      { q: 'A 12 × 6 table. How many axes at most?', n: 5, t: 0, y: 'min(11, 5).' },
      { q: 'The Mathematics profile for the Textbook column? (two decimals)', n: .69, t: .003, y: '55 / 80 = 0.6875.' },
      { q: 'Why do we divide by cⱼ in the χ² distance?', o: ['So that rare columns carry weight', 'To make the numbers smaller', 'Because the total is 1'], a: 0, y: 'This is why very rare categories can dominate.' },
      { q: 'A row point is close to a column point. The distance between them', o: ['Is the χ² distance', 'Cannot be interpreted directly'], a: 1, y: 'Go back to the profiles and the contributions.' },
      { q: 'A map shaped like an arch for ordered categories', o: ['Guttman effect', 'An outlier', 'A calculation error'], a: 0, y: 'Axis 2 is roughly a function of axis 1.' }
    ],
    9: [
      { q: 'TD3 Ex 4: Q = 3 and J = 8. What is the total inertia? (3 decimals)', n: 1.667, t: .002, y: '(8 − 3) / 3.' },
      { q: 'What is the Benzécri threshold when Q = 4?', n: .25, t: 0, y: '1/Q.' },
      { q: 'The sum of each row in the complete disjunctive table with Q = 3', n: 3, t: 0, y: 'One category per variable.' },
      { q: 'TD3 Ex 5: the total inertia (Pagès)?', n: 5, t: 0, y: '2 + 1 + 2.' },
      { q: '300 customers: age, income, gender and city. Which method?', o: ['PCA', 'MCA', 'FAMD'], a: 2, y: 'A mix of variables in a single table.' },
      { q: 'The variable continent in a PCA on countries', o: ['We code it 1 to 5 and add it', 'We use it as a supplementary variable', 'We remove the countries'], a: 1, y: 'It colors the map and does not affect the axes.' }
    ]
  };
  const KEY = 'ad-sim-quiz-v1'; let S = {}; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  /* accepts 0.75, 0,75 and 3/4 */
  const value = v => { const [a, b] = String(v).replace(/,/g, '.').replace('%', '').replace('−', '-').split('/').map(parseFloat); return b === undefined ? a : a / b; };
  const right = c => Q[c].filter((q, i) => S[c + '-' + i] && S[c + '-' + i].ok).length;
  const bidi = s => s.replace(/`([^`]+)`/g, (m, c) => `<code>${esc(c)}</code>`).split(/(<code>.*?<\/code>)/).map((p, i) => i % 2 ? p : p.replace(/(?!)/g, m => `<bdi dir="ltr">${m}</bdi>`)).join('');

  const toc = () => { $('#toc').innerHTML = CH.map(([t, d], i) => `<a href="#ch${i + 1}"><b>${i + 1}</b><strong>${t}</strong><em>${num(`${right(i + 1)}/${Q[i + 1].length}`)}</em><small>${d}</small></a>`).join(''); };
  $('#nav').innerHTML = `<a href="#home">Home</a>` + SHORT.map((t, i) => `<a href="#ch${i + 1}">${i + 1}. ${t}</a>`).join('') + MORE.map(([k, t]) => `<a href="#${k}">${t}</a>`).join('');

  function quiz(host) {
    const c = +host.dataset.quiz;
    host.innerHTML = `<h2>Test yourself</h2><p class="score" aria-live="polite"></p><ol>${Q[c].map((q, i) => `<li data-i="${i}"><p>${bidi(q.q)}</p><div class="opts">${q.o ? q.o.map((o, k) => `<button type="button" data-k="${k}">${/`|<\/?(?:b|i|bdi|code|br|em|strong)\b/.test(o) ? bidi(o) : ltr(esc(o))}</button>`).join('') : `<input id="q${c}-${i}" dir="ltr" inputmode="decimal" autocomplete="off" aria-label="Your answer" placeholder="…"><button type="button" class="go">Check</button>`}</div><div class="why" aria-live="polite"></div></li>`).join('')}</ol><div class="pager">${c > 1 ? `<a href="#ch${c - 1}">Previous: ${CH[c - 2][0]}</a>` : '<span></span>'}${c < CH.length ? `<a href="#ch${c + 1}">Next: ${CH[c][0]}</a>` : '<a href="#train">To practice</a>'}</div>`;
    const show = (li, i) => { const q = Q[c][i], s = S[c + '-' + i]; if (!s) return; if (q.o) $$('button', li).forEach((b, k) => { b.className = k === s.v ? (s.ok ? 'ok' : 'no') : ''; }); else $('input', li).value = s.v; $('.why', li).innerHTML = (s.ok ? '<b>Correct.</b> ' : '<b>Not yet.</b> ') + (s.ok ? bidi(q.y) : q.o ? 'Try another option.' : 'Calculate again, or <button type="button" data-sol>show me the solution</button>'); };
    const score = () => { $('.score', host).innerHTML = `You answered ${num(right(c), 0)} of ${num(Q[c].length, 0)} correctly. Type only the number, for example <bdi dir="ltr">0.94</bdi>.`; };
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
    const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); const n = e.target.dataset.sim; try { SIM[n](e.target); } catch (x) { console.error(n, x); e.target.innerHTML = '<p class="no3d">This simulation could not run. Reload the page or try another browser.</p>'; } }), { rootMargin: '500px' });
    $$('.sim', v).forEach(s => io.observe(s));
  }
  function route(first) {
    const h = location.hash.slice(1), el = h && document.getElementById(h), id = el ? (el.classList.contains('view') ? h : (el.closest('.view') || {}).id) || 'home' : 'home';
    $$('.view').forEach(v => { v.hidden = v.id !== id; });
    $$('#nav a').forEach(a => { const on = a.getAttribute('href') === '#' + id; on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); if (on) { const n = $('#nav'), r = a.getBoundingClientRect(), q = n.getBoundingClientRect(); n.scrollLeft += r.left - q.left - (q.width - r.width) / 2; } });
    open(id); if (el && !el.classList.contains('view')) el.scrollIntoView(); else if (first !== true) scrollTo(0, 0);
  }
  /* buttons that open an exercise in the solver */
  document.addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (!b) return; const [m, x] = b.dataset.open.split('|'); location.hash = '#solver'; let k = 0; const t = setInterval(() => { if (window.openSolver) { clearInterval(t); openSolver(m, x); scrollTo(0, 0); } else if (++k > 60) clearInterval(t); }, 50); });
  toc(); addEventListener('hashchange', route); route(true);
  if (document.fonts) document.fonts.ready.then(() => onTheme.forEach(f => f()));
}
