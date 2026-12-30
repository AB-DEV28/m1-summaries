'use strict';
{
  const CH = [
    ['الأساسيات', 'القواعد مقابل التعلم، المفردات، روبوت يتعلم بالمكافأة'],
    ['المعالجة المسبقة', 'القيم الناقصة، One-hot في 3D، التحجيم، SMOTE'],
    ['الانحدار', 'Least squares، Gradient descent في 3D، Ridge وLasso'],
    ['التصنيف', 'KNN، Naive Bayes، Logistic، SVM، Tree، Perceptron، المقاييس'],
    ['Ensemble', 'Voting، غابة في 3D، AdaBoost خطوة بخطوة'],
    ['Clustering', 'K-Means في 3D، Dendrogram، DBSCAN'],
    ['التقييم', 'K-Fold، Bias وVariance، البحث عن hyperparameters'],
    ['الخصائص وPCA', 'لعنة الأبعاد، PCA باليد ثم في 3D']
  ];
  /* o: options + a: index of the right one, or n: number + t: tolerance */
  const Q = {
    1: [
      { q: 'أي هذه hyperparameter؟', o: ['w في الانحدار الخطي', 'k في KNN', 'b (bias)', 'ŷ'], a: 1, y: 'k تختاره أنت قبل التدريب. أما w وb فتتعلمهما الآلة من البيانات.' },
      { q: 'نموذج دقته 99% على train و72% على test. ما المشكلة؟', o: ['Underfitting', 'Overfitting', 'لا مشكلة', 'Data scaling'], a: 1, y: 'حفظ بيانات التدريب ولم يعمّم: الفجوة 27 نقطة.' },
      { q: 'في لعبة Checkers لـ Samuel، ما هو P عند Mitchell؟', o: ['لعب Checkers', 'مباريات كثيرة ضد نفسه', 'نسبة المباريات التي يفوز بها'], a: 2, y: 'T = لعب Checkers، وE = المباريات ضد نفسه، وP = نسبة الفوز.' },
      { q: 'متجر يريد تقسيم زبائنه إلى مجموعات غير معروفة مسبقًا.', o: ['Classification', 'Regression', 'Clustering', 'Reinforcement'], a: 2, y: 'لا توجد labels، ونبحث عن مجموعات: Unsupervised، تحديدًا Clustering.' }
    ],
    2: [
      { q: 'Income = 30, 45, 50, 35, 40, 40. احسب Min-Max للقيمة 45.', n: .75, t: .006, y: '(45 − 30) / (50 − 30) = 15 / 20 = 0.75' },
      { q: 'للبيانات نفسها: μ = 40 وσ = 6.455. احسب Z-score للقيمة 50.', n: 1.549, t: .01, y: '(50 − 40) / 6.455 = 1.549' },
      { q: 'متى نطبّق SMOTE؟', o: ['قبل التقسيم، على كل البيانات', 'بعد التقسيم، على train فقط', 'بعد التقسيم، على test فقط'], a: 1, y: 'يجب أن يبقى test بتوزيعه الأصلي، وإلا حدث Data leakage وتقييم خادع.' },
      { q: 'أي خوارزمية لا تحتاج إلى التحجيم؟', o: ['KNN', 'SVM', 'Decision Tree', 'K-Means'], a: 2, y: 'كل تقسيم يقارن feature واحدة بعتبة، والتحجيم لا يغيّر الترتيب.' },
      { q: 'عمود City فيه 4 مدن. كم عمودًا يعطي One-hot مع drop="first"؟', n: 3, t: 0, y: '4 − 1 = 3. الحذف يتفادى Dummy variable trap.' }
    ],
    3: [
      { q: 'x = 50, 60, 70, 80, 90 وy = 100, 120, 140, 160, 180. احسب w₁.', n: 2, t: .005, y: 'Σ(x−x̄)(y−ȳ) = 2000 وΣ(x−x̄)² = 1000، إذن w₁ = 2 وw₀ = 140 − 2×70 = 0.' },
      { q: 'SSE = 2.3 وn = 4. احسب RMSE.', n: .758, t: .003, y: 'MSE = 2.3/4 = 0.575، وRMSE = √0.575 = 0.758' },
      { q: 'w₁ = 1، والمشتقة ∂J/∂w₁ = −4، وα = 0.1. ما قيمة w₁ بعد خطوة واحدة؟', n: 1.4, t: .005, y: 'w₁ − α·∂J/∂w₁ = 1 − 0.1×(−4) = 1.4' },
      { q: 'أيهما يستطيع حذف features بجعل معاملها صفرًا تمامًا؟', o: ['Ridge', 'Lasso', 'OLS'], a: 1, y: 'عقوبة L1 تبلغ الصفر، وL2 تقلّص فقط.' },
      { q: 'ماذا يحدث إذا كانت λ كبيرة جدًا؟', o: ['Overfitting', 'Underfitting', 'لا شيء'], a: 1, y: 'كل المعاملات تقترب من 0 ويصبح النموذج شبه ثابت.' }
    ],
    4: [
      { q: 'المسافة الإقليدية بين Q(3,3) وB1(5,4)؟', n: 2.236, t: .006, y: '√(2² + 1²) = √5 = 2.236' },
      { q: 'z = −3 + 1.5x مع x = 3. احسب σ(z).', n: .818, t: .003, y: 'z = 1.5، وσ = 1/(1 + e^−1.5) = 0.818، إذن ŷ = 1' },
      { q: 'عقدة فيها 6 من A و4 من B. احسب Gini.', n: .48, t: .003, y: '1 − (0.6² + 0.4²) = 1 − 0.52 = 0.48' },
      { q: 'TP = 40, FN = 10, FP = 5, TN = 45. احسب F1.', n: .842, t: .003, y: 'P = 40/45 = 0.889، وR = 40/50 = 0.8، وF1 = 2PR/(P+R) = 0.842' },
      { q: '‖w‖ = 4 في SVM. ما عرض الهامش؟', n: .5, t: .001, y: '2 / ‖w‖ = 2/4 = 0.5' },
      { q: 'لماذا لا يحل Perceptron واحد مسألة XOR؟', o: ['لأن α صغير', 'لأنها غير قابلة للفصل بخط', 'لأن البيانات قليلة'], a: 1, y: 'حدّه خطي دائمًا، وXOR غير linearly separable.' },
      { q: 'Precision: A = 90%, B = 80%, C = 60% مع supports 50, 30, 20. احسب Weighted average (%).', n: 81, t: .1, y: '(0.9×50 + 0.8×30 + 0.6×20)/100 = 81%. أما Macro فهو 76.67%.' }
    ],
    5: [
      { q: 'P(A) = 0.95, 0.40, 0.45. ما نتيجة Hard ثم Soft voting؟', o: ['A ثم A', 'B ثم A', 'A ثم B', 'B ثم B'], a: 1, y: 'Hard: صوتان لـ B. Soft: المتوسط 0.60 > 0.5، إذن A.' },
      { q: 'مصنّف AdaBoost خطؤه الموزون ε = 0.3. احسب α.', n: .424, t: .003, y: '½·ln(0.7/0.3) = ½ × 0.847 = 0.424' },
      { q: 'Bagging يخفّض أساسًا:', o: ['Bias', 'Variance', 'عدد features'], a: 1, y: 'متوسط نماذج متقلبة ومستقلة أكثر استقرارًا. أما Boosting فيخفّض Bias.' },
      { q: 'ما النسبة التقريبية للأمثلة خارج كل عينة bootstrap (%)؟', n: 36.8, t: .9, y: '(1 − 1/N)^N → e⁻¹ ≈ 0.368. هذه هي OOB samples.' }
    ],
    6: [
      { q: 'النقاط 1, 2, 6, 8, 9, 15 مع c₁ = 1 وc₂ = 2. ما قيمة c₂ بعد التكرار الأول؟', n: 8, t: .01, y: 'C₂ = {2, 6, 8, 9, 15}، والمتوسط = 40/5 = 8' },
      { q: 'النقاط 1, 1.5, 2, 5, 5.5, 6, 6.5, 10 مع eps = 0.6 وminPts = 3. ما نوع النقطة 2؟', o: ['Core', 'Border', 'Noise'], a: 1, y: 'جيرانها {1.5, 2} فقط، أي 2 < 3، لكنها قريبة من 1.5 وهي Core.' },
      { q: 'a(i) = 2 وb(i) = 5. احسب Silhouette.', n: .6, t: .003, y: '(5 − 2) / max(2, 5) = 0.6' },
      { q: 'عناقيد على شكل هلالين مع ضجيج. ماذا تختار؟', o: ['K-Means', 'DBSCAN', 'Linear Regression'], a: 1, y: 'أي شكل + كشف الضجيج = DBSCAN.' },
      { q: 'المسافة بين {A=1, B=2} و{C=5, D=7} بـ Complete link؟', n: 6, t: .001, y: 'أبعد زوج: |1 − 7| = 6. وSingle link يعطي |2 − 5| = 3.' }
    ],
    7: [
      { q: 'Grid search: 3 قيم لـ k و2 للمسافة مع cv = 5. كم تدريبًا؟', n: 30, t: 0, y: '3 × 2 × 5 = 30' },
      { q: 'خطأ train مرتفع وخطأ validation مرتفع. التشخيص؟', o: ['Overfitting', 'Underfitting', 'Good fit'], a: 1, y: 'النموذج أبسط من المسألة. زد التعقيد أو أضف features.' },
      { q: 'هل نعيد تهيئة النموذج في كل fold؟', o: ['نعم، من الصفر', 'لا، نواصل التدريب'], a: 0, y: 'كل fold تجربة مستقلة. ولو واصلنا لرأى النموذج بيانات التحقق.' },
      { q: 'بيانات مبيعات يومية. أي تقسيم؟', o: ['K-Fold عادي', 'Time series CV', 'LOOCV'], a: 1, y: 'لا يجوز التدرب على المستقبل والتحقق على الماضي.' },
      { q: 'LOOCV على 500 مثال. كم تدريبًا؟', n: 500, t: 0, y: 'K = N، إذن 500.' }
    ],
    8: [
      { q: 'λ₁ = 9.34 وλ₂ = 0.41. ما نسبة التباين التي يشرحها PC1 (%)؟', n: 95.8, t: .2, y: '9.34 / (9.34 + 0.41) = 95.8%' },
      { q: 'Lasso طريقة اختيار من نوع:', o: ['Filter', 'Wrapper', 'Embedded'], a: 2, y: 'الاختيار يحدث أثناء التدريب نفسه.' },
      { q: 'ما الفرق بين PCA وLDA؟', o: ['PCA تستعمل labels وLDA لا', 'PCA تعظّم التباين وLDA تعظّم الفصل بين الفئات', 'لا فرق'], a: 1, y: 'PCA غير مشرفة وLDA مشرفة.' },
      { q: 'PolynomialFeatures(degree=2, include_bias=False) على متغيرين. كم عمودًا؟', n: 5, t: 0, y: 'x₁, x₂, x₁², x₁x₂, x₂²' },
      { q: 'ماذا يمثل eigenvalue في PCA؟', o: ['اتجاه المكوّن', 'التباين على طول المكوّن', 'عدد المكوّنات'], a: 1, y: 'الاتجاه هو eigenvector، ومقدار التباين هو eigenvalue.' }
    ]
  };
  const KEY = 'ml-sim-quiz-v1'; let S = {}; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  const right = c => Q[c].filter((q, i) => S[c + '-' + i] && S[c + '-' + i].ok).length;
  const bidi = s => s.replace(/[A-Za-z0-9αβσμλεŷΣ√½‖(|−][^\u0600-\u06ff،؟:]*[A-Za-z0-9)%‖²₁₂|]/g, m => `<bdi dir="ltr">${m.replace(/</g, '&lt;')}</bdi>`);

  const toc = () => { $('#toc').innerHTML = CH.map(([t, d], i) => `<a href="#ch${i + 1}"><b>${i + 1}</b><strong>${t}</strong><em>${num(`${right(i + 1)}/${Q[i + 1].length}`)}</em><small>${d}</small></a>`).join(''); };
  $('#nav').innerHTML = `<a href="#home">الرئيسية</a>` + CH.map(([t], i) => `<a href="#ch${i + 1}">${i + 1}. ${t}</a>`).join('');

  function quiz(host) {
    const c = +host.dataset.quiz;
    host.innerHTML = `<h2>اختبر نفسك</h2><p class="score" aria-live="polite"></p><ol>${Q[c].map((q, i) => `<li data-i="${i}"><p>${bidi(q.q)}</p><div class="opts">${q.o ? q.o.map((o, k) => `<button type="button" data-k="${k}">${bidi(o)}</button>`).join('') : `<input id="q${c}-${i}" dir="ltr" inputmode="decimal" autocomplete="off" aria-label="جوابك" placeholder="0.000"><button type="button" class="go">تحقق</button>`}</div><div class="why" aria-live="polite"></div></li>`).join('')}</ol><div class="pager">${c > 1 ? `<a href="#ch${c - 1}">السابق: ${CH[c - 2][0]}</a>` : '<span></span>'}${c < 8 ? `<a href="#ch${c + 1}">التالي: ${CH[c][0]}</a>` : '<a href="#home">العودة إلى الفهرس</a>'}</div>`;
    const show = (li, i) => { const q = Q[c][i], s = S[c + '-' + i]; if (!s) return; if (q.o) $$('button', li).forEach((b, k) => { b.className = k === s.v ? (s.ok ? 'ok' : 'no') : ''; }); else $('input', li).value = s.v; $('.why', li).innerHTML = (s.ok ? '<b>صحيح.</b> ' : '<b>ليس بعد.</b> ') + (s.ok ? bidi(q.y) : q.o ? 'جرّب اختيارًا آخر.' : 'راجع الصيغة وأعد الحساب، أو <button type="button" data-sol>أرني الحل</button>'); };
    const score = () => { $('.score', host).innerHTML = `أجبت صحيحًا عن ${num(right(c), 0)} من ${num(Q[c].length, 0)}. استعمل النقطة للأعداد العشرية، وثلاثة أرقام بعدها.`; };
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
    const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); const n = e.target.dataset.sim; try { SIM[n](e.target); } catch (x) { console.error(n, x); e.target.innerHTML = '<p class="no3d">تعذّر تشغيل هذه المحاكاة. حدّث الصفحة أو جرّب متصفحًا آخر.</p>'; } }), { rootMargin: '500px' });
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
