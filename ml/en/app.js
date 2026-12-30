'use strict';
{
  const CH = [
    ['Fundamentals', 'Rules vs. learning, vocabulary, a robot that learns from rewards'],
    ['Preprocessing', 'Missing values, One-hot in 3D, scaling, SMOTE'],
    ['Regression', 'Least squares, Gradient descent in 3D, Ridge and Lasso'],
    ['Classification', 'KNN, Naive Bayes, Logistic, SVM, Tree, Perceptron, metrics'],
    ['Ensemble', 'Voting, a forest in 3D, AdaBoost step by step'],
    ['Clustering', 'K-Means in 3D, Dendrogram, DBSCAN'],
    ['Evaluation', 'K-Fold, Bias and Variance, hyperparameter search'],
    ['Features and PCA', 'The curse of dimensionality, PCA by hand then in 3D']
  ];
  /* o: options + a: index of the right one, or n: number + t: tolerance */
  const Q = {
    1: [
      { q: 'Which of these is a hyperparameter?', o: ['w in linear regression', 'k in KNN', 'b (bias)', 'ŷ'], a: 1, y: 'You choose k before training. The machine learns w and b from the data.' },
      { q: 'A model has 99% accuracy on train and 72% on test. What is the problem?', o: ['Underfitting', 'Overfitting', 'No problem', 'Data scaling'], a: 1, y: 'It memorized the training data and did not generalize: the gap is 27 points.' },
      { q: 'In Samuel’s Checkers game, what is P according to Mitchell?', o: ['Playing Checkers', 'Many games against itself', 'The fraction of games it wins'], a: 2, y: 'T = playing Checkers, E = the games against itself, and P = the win rate.' },
      { q: 'A store wants to split its customers into groups that are not known in advance.', o: ['Classification', 'Regression', 'Clustering', 'Reinforcement'], a: 2, y: 'There are no labels and we are looking for groups: Unsupervised, more precisely Clustering.' }
    ],
    2: [
      { q: 'Income = 30, 45, 50, 35, 40, 40. Compute Min-Max for the value 45.', n: .75, t: .006, y: '(45 − 30) / (50 − 30) = 15 / 20 = 0.75' },
      { q: 'For the same data: μ = 40 and σ = 6.455. Compute the Z-score of the value 50.', n: 1.549, t: .01, y: '(50 − 40) / 6.455 = 1.549' },
      { q: 'When do we apply SMOTE?', o: ['Before the split, on all the data', 'After the split, on train only', 'After the split, on test only'], a: 1, y: 'test must keep its original distribution, otherwise you get Data leakage and a misleading evaluation.' },
      { q: 'Which algorithm does not need scaling?', o: ['KNN', 'SVM', 'Decision Tree', 'K-Means'], a: 2, y: 'Each split compares one feature with a threshold, and scaling does not change the order.' },
      { q: 'The City column has 4 cities. How many columns does One-hot give with drop="first"?', n: 3, t: 0, y: '4 − 1 = 3. Dropping one avoids the Dummy variable trap.' }
    ],
    3: [
      { q: 'x = 50, 60, 70, 80, 90 and y = 100, 120, 140, 160, 180. Compute w₁.', n: 2, t: .005, y: 'Σ(x−x̄)(y−ȳ) = 2000 and Σ(x−x̄)² = 1000, so w₁ = 2 and w₀ = 140 − 2×70 = 0.' },
      { q: 'SSE = 2.3 and n = 4. Compute RMSE.', n: .758, t: .003, y: 'MSE = 2.3/4 = 0.575, and RMSE = √0.575 = 0.758' },
      { q: 'w₁ = 1, the derivative ∂J/∂w₁ = −4, and α = 0.1. What is w₁ after one step?', n: 1.4, t: .005, y: 'w₁ − α·∂J/∂w₁ = 1 − 0.1×(−4) = 1.4' },
      { q: 'Which one can remove features by making their coefficient exactly zero?', o: ['Ridge', 'Lasso', 'OLS'], a: 1, y: 'The L1 penalty reaches zero, while L2 only shrinks.' },
      { q: 'What happens if λ is very large?', o: ['Overfitting', 'Underfitting', 'Nothing'], a: 1, y: 'All coefficients get close to 0 and the model becomes almost constant.' }
    ],
    4: [
      { q: 'The Euclidean distance between Q(3,3) and B1(5,4)?', n: 2.236, t: .006, y: '√(2² + 1²) = √5 = 2.236' },
      { q: 'z = −3 + 1.5x with x = 3. Compute σ(z).', n: .818, t: .003, y: 'z = 1.5, and σ = 1/(1 + e^−1.5) = 0.818, so ŷ = 1' },
      { q: 'A node has 6 of A and 4 of B. Compute Gini.', n: .48, t: .003, y: '1 − (0.6² + 0.4²) = 1 − 0.52 = 0.48' },
      { q: 'TP = 40, FN = 10, FP = 5, TN = 45. Compute F1.', n: .842, t: .003, y: 'P = 40/45 = 0.889, R = 40/50 = 0.8, and F1 = 2PR/(P+R) = 0.842' },
      { q: '‖w‖ = 4 in SVM. What is the margin width?', n: .5, t: .001, y: '2 / ‖w‖ = 2/4 = 0.5' },
      { q: 'Why can’t a single Perceptron solve the XOR problem?', o: ['Because α is small', 'Because it is not separable by a line', 'Because there is too little data'], a: 1, y: 'Its boundary is always linear, and XOR is not linearly separable.' },
      { q: 'Precision: A = 90%, B = 80%, C = 60% with supports 50, 30, 20. Compute the Weighted average (%).', n: 81, t: .1, y: '(0.9×50 + 0.8×30 + 0.6×20)/100 = 81%. The Macro average is 76.67%.' }
    ],
    5: [
      { q: 'P(A) = 0.95, 0.40, 0.45. What is the result of Hard, then Soft voting?', o: ['A then A', 'B then A', 'A then B', 'B then B'], a: 1, y: 'Hard: two votes for B. Soft: the average is 0.60 > 0.5, so A.' },
      { q: 'An AdaBoost classifier has weighted error ε = 0.3. Compute α.', n: .424, t: .003, y: '½·ln(0.7/0.3) = ½ × 0.847 = 0.424' },
      { q: 'Bagging mainly reduces:', o: ['Bias', 'Variance', 'The number of features'], a: 1, y: 'The average of unstable, independent models is more stable. Boosting reduces Bias.' },
      { q: 'Roughly what percentage of examples is left out of each bootstrap sample (%)?', n: 36.8, t: .9, y: '(1 − 1/N)^N → e⁻¹ ≈ 0.368. These are the OOB samples.' }
    ],
    6: [
      { q: 'The points 1, 2, 6, 8, 9, 15 with c₁ = 1 and c₂ = 2. What is c₂ after the first iteration?', n: 8, t: .01, y: 'C₂ = {2, 6, 8, 9, 15}, and the mean = 40/5 = 8' },
      { q: 'The points 1, 1.5, 2, 5, 5.5, 6, 6.5, 10 with eps = 0.6 and minPts = 3. What type is point 2?', o: ['Core', 'Border', 'Noise'], a: 1, y: 'Its neighbors are only {1.5, 2}, so 2 < 3, but it is close to 1.5, which is Core.' },
      { q: 'a(i) = 2 and b(i) = 5. Compute the Silhouette.', n: .6, t: .003, y: '(5 − 2) / max(2, 5) = 0.6' },
      { q: 'Clusters shaped like two crescents, with noise. What do you choose?', o: ['K-Means', 'DBSCAN', 'Linear Regression'], a: 1, y: 'Any shape + noise detection = DBSCAN.' },
      { q: 'The distance between {A=1, B=2} and {C=5, D=7} with Complete link?', n: 6, t: .001, y: 'The farthest pair: |1 − 7| = 6. Single link gives |2 − 5| = 3.' }
    ],
    7: [
      { q: 'Grid search: 3 values for k and 2 for the distance, with cv = 5. How many trainings?', n: 30, t: 0, y: '3 × 2 × 5 = 30' },
      { q: 'High train error and high validation error. What is the diagnosis?', o: ['Overfitting', 'Underfitting', 'Good fit'], a: 1, y: 'The model is too simple for the problem. Increase the complexity or add features.' },
      { q: 'Do we reinitialize the model in each fold?', o: ['Yes, from scratch', 'No, we continue training'], a: 0, y: 'Each fold is an independent experiment. If we continued, the model would have already seen the validation data.' },
      { q: 'Daily sales data. Which split?', o: ['Regular K-Fold', 'Time series CV', 'LOOCV'], a: 1, y: 'You must not train on the future and validate on the past.' },
      { q: 'LOOCV on 500 examples. How many trainings?', n: 500, t: 0, y: 'K = N, so 500.' }
    ],
    8: [
      { q: 'λ₁ = 9.34 and λ₂ = 0.41. What percentage of the variance does PC1 explain (%)?', n: 95.8, t: .2, y: '9.34 / (9.34 + 0.41) = 95.8%' },
      { q: 'Lasso is a selection method of the type:', o: ['Filter', 'Wrapper', 'Embedded'], a: 2, y: 'The selection happens during training itself.' },
      { q: 'What is the difference between PCA and LDA?', o: ['PCA uses labels and LDA does not', 'PCA maximizes variance and LDA maximizes the separation between classes', 'No difference'], a: 1, y: 'PCA is unsupervised and LDA is supervised.' },
      { q: 'PolynomialFeatures(degree=2, include_bias=False) on two variables. How many columns?', n: 5, t: 0, y: 'x₁, x₂, x₁², x₁x₂, x₂²' },
      { q: 'What does an eigenvalue represent in PCA?', o: ['The direction of the component', 'The variance along the component', 'The number of components'], a: 1, y: 'The direction is the eigenvector, and the amount of variance is the eigenvalue.' }
    ]
  };
  const KEY = 'ml-sim-quiz-v1'; let S = {}; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  const right = c => Q[c].filter((q, i) => S[c + '-' + i] && S[c + '-' + i].ok).length;
  const bidi = s => s.replace(/<(?!\/?(?:bdi|b|i|br|code|span|em|strong|sub|sup|small|u|a)[ \/>])/g, m => `<bdi dir="ltr">${m.replace(/</g, '&lt;')}</bdi>`);

  const toc = () => { $('#toc').innerHTML = CH.map(([t, d], i) => `<a href="#ch${i + 1}"><b>${i + 1}</b><strong>${t}</strong><em>${num(`${right(i + 1)}/${Q[i + 1].length}`)}</em><small>${d}</small></a>`).join(''); };
  $('#nav').innerHTML = `<a href="#home">Home</a>` + CH.map(([t], i) => `<a href="#ch${i + 1}">${i + 1}. ${t}</a>`).join('');

  function quiz(host) {
    const c = +host.dataset.quiz;
    host.innerHTML = `<h2>Test yourself</h2><p class="score" aria-live="polite"></p><ol>${Q[c].map((q, i) => `<li data-i="${i}"><p>${bidi(q.q)}</p><div class="opts">${q.o ? q.o.map((o, k) => `<button type="button" data-k="${k}">${bidi(o)}</button>`).join('') : `<input id="q${c}-${i}" dir="ltr" inputmode="decimal" autocomplete="off" aria-label="Your answer" placeholder="0.000"><button type="button" class="go">Check</button>`}</div><div class="why" aria-live="polite"></div></li>`).join('')}</ol><div class="pager">${c > 1 ? `<a href="#ch${c - 1}">Previous: ${CH[c - 2][0]}</a>` : '<span></span>'}${c < 8 ? `<a href="#ch${c + 1}">Next: ${CH[c][0]}</a>` : '<a href="#home">Back to contents</a>'}</div>`;
    const show = (li, i) => { const q = Q[c][i], s = S[c + '-' + i]; if (!s) return; if (q.o) $$('button', li).forEach((b, k) => { b.className = k === s.v ? (s.ok ? 'ok' : 'no') : ''; }); else $('input', li).value = s.v; $('.why', li).innerHTML = (s.ok ? '<b>Correct.</b> ' : '<b>Not yet.</b> ') + (s.ok ? bidi(q.y) : q.o ? 'Try another choice.' : 'Review the formula and recalculate, or <button type="button" data-sol>show me the solution</button>'); };
    const score = () => { $('.score', host).innerHTML = `You answered ${num(right(c), 0)} of ${num(Q[c].length, 0)} correctly. Use a dot for decimal numbers, with three digits after it.`; };
    const answer = (li, v) => { const i = +li.dataset.i, q = Q[c][i]; S[c + '-' + i] = q.o ? { v, ok: v === q.a } : { v, ok: Math.abs(parseFloat(String(v).replace(',', '.').replace('%', '')) - q.n) <= q.t + 1e-9 }; save(); show(li, i); score(); toc(); };
    host.onclick = e => { const b = e.target.closest('button'); if (!b) return; const li = b.closest('li'); if ('sol' in b.dataset) $('.why', li).innerHTML = bidi(Q[c][li.dataset.i].y); else if (b.dataset.k) answer(li, +b.dataset.k); else if ($('input', li).value.trim()) answer(li, $('input', li).value.trim()); };
    host.onkeydown = e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.value.trim()) answer(e.target.closest('li'), e.target.value.trim()); };
    $$('li', host).forEach((li, i) => show(li, i)); score();
  }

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
