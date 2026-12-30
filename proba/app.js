'use strict';
{
  const CH = [
    ['المجموعات والقياس', 'Venn، σ-algebra في 3D، قياس Lebesgue–Stieltjes'],
    ['الفضاء الاحتمالي', 'العد، الاحتمال الشرطي، Bayes'],
    ['المتغير العشوائي', 'F(x)، التوقع كنقطة توازن، الأعداد الكبيرة'],
    ['قوانين منفصلة', 'Bernoulli، Binomial، Poisson، Geometric'],
    ['المتغير المتصل', 'الكثافة والمساحة، Y = X²، السلسلة 3 محلولة'],
    ['قوانين متصلة', 'Uniform، Exponential، Normal في 3D'],
    ['زوج من المتغيرات', 'الجدول المشترك في 3D، cov، السلسلة 4 محلولة']
  ];
  /* o: options + a: index of the right one, or n: number + t: tolerance */
  const Q = {
    1: [
      { q: 'E فيها 5 عناصر. كم عنصرًا في P(E)؟', n: 32, t: 0, y: '2⁵ = 32' },
      { q: 'E = {x₁, x₂, x₃}. هل العائلة {∅, {x₁}, E} هي σ-algebra؟', o: ['نعم', 'لا'], a: 1, y: 'تنقص متممة {x₁}، وهي {x₂, x₃}.' },
      { q: 'كم عنصرًا في σ-algebra المولّدة بمجموعة واحدة A (غير ∅ وغير E)؟', n: 4, t: 0, y: '∅ وA ومتممتها وE.' },
      { q: 'قياس Lebesgue للفترة ]2, 7[؟', n: 5, t: 0, y: '7 − 2 = 5. الطرفان لا يغيران شيئًا.' },
      { q: 'f متصلة عند a. كم يساوي m({a})؟', n: 0, t: 0, y: 'm({a}) = f(a) − f(a⁻) = 0. القياس موجب فقط عند القفزات.' },
      { q: 'قياس Dirac عند 0 للمجموعة [1, 5]؟', n: 0, t: 0, y: 'العدد 0 ليس داخل المجموعة.' }
    ],
    2: [
      { q: '12 قطعة منها 4 معيبة. نسحب 2. ما احتمال أن تكون واحدة على الأقل معيبة؟', n: 38 / 66, t: .006, y: '1 − 28/66 = 38/66 ≈ 0.576' },
      { q: 'P(A) = 0.25 وP(B) = 0.15 وP(A∩B) = 0.10. احسب P(A | B).', n: 2 / 3, t: .008, y: '0.10 / 0.15 = 2/3 ≈ 0.667' },
      { q: 'A وB مستقلان، P(A) = 0.4 وP(B) = 0.5. احسب P(A∪B).', n: .7, t: .001, y: '0.4 + 0.5 − 0.4 × 0.5 = 0.7' },
      { q: 'المصنع: الحصص 25%, 35%, 40% والمعيب 5%, 4%, 2%. احسب P(D).', n: .0345, t: .0003, y: '0.0125 + 0.014 + 0.008 = 0.0345' },
      { q: 'في المصنع نفسه، قطعة معيبة. ما احتمال أنها من B؟', n: .4058, t: .005, y: '0.014 / 0.0345 ≈ 0.406' },
      { q: 'A وB غير متلائمين، واحتمال كل منهما أكبر من 0. هل هما مستقلان؟', o: ['نعم', 'لا'], a: 1, y: 'P(A∩B) = 0 بينما P(A)P(B) > 0.' }
    ],
    3: [
      { q: 'رميتان، وX عدد مرات P. احسب Var(X).', n: .5, t: .001, y: '(0−1)²·¼ + 0 + (2−1)²·¼ = ½ (وليس ¾ كما في الشريحة).' },
      { q: 'للمتغير نفسه: F(1.5) = ؟', n: .75, t: .001, y: 'P(X ≤ 1.5) = ¼ + ½ = ¾' },
      { q: 'Var(X) = 2. احسب Var(3X + 7).', n: 18, t: 0, y: '3² × 2 = 18. الإضافة لا تغيّر التباين.' },
      { q: 'E(X) = 3 وE(X²) = 10. احسب σ(X).', n: 1, t: .001, y: 'Var = 10 − 9 = 1' },
      { q: 'دالة التوزيع F لمتغير منفصل:', o: ['متصلة دائمًا', 'درجية ومتصلة من اليمين', 'متناقصة'], a: 1, y: 'تقفز عند كل قيمة بمقدار احتمالها.' }
    ],
    4: [
      { q: 'X ~ B(4, ½). احسب P(X = 2).', n: .375, t: .001, y: '6 / 16 = 3/8' },
      { q: 'X ~ B(10, 0.3). احسب Var(X).', n: 2.1, t: .001, y: 'np(1−p) = 10 × 0.3 × 0.7 = 2.1' },
      { q: 'نرمي قطعة نقد حتى أول وجه. ما احتمال أن يكون في الرمية 3؟', n: .125, t: .001, y: 'p(1−p)² = ½ × ¼ = 1/8' },
      { q: 'X₁ ~ Poisson(2) وX₂ ~ Poisson(3) مستقلان. احسب P(X₁ + X₂ = 2).', n: .0842, t: .001, y: '25/2 · e⁻⁵ ≈ 0.0842' },
      { q: '1000 منتج، احتمال العيب 0.002. أي قانون يقرّب عدد المعيبة؟', o: ['Poisson(2)', 'Geometric(0.002)', 'Uniform'], a: 0, y: 'n كبير وp صغير، وnp = 2.' },
      { q: 'X ~ Poisson(2). احسب P(X ≥ 1).', n: .8647, t: .002, y: '1 − e⁻² ≈ 0.865' }
    ],
    5: [
      { q: 'f(x) = k(4x − 2x²) على ]0, 2[. ما قيمة k؟', n: .375, t: .001, y: 'المساحة 8k/3 = 1، إذن k = 3/8.' },
      { q: 'f(x) = (3/2)x² على [−1, 1]. احسب P(X ≥ ½).', n: .4375, t: .002, y: '½(1 − 1/8) = 7/16' },
      { q: 'X متصل. كم يساوي P(X = 1)؟', n: 0, t: 0, y: 'مساحة خط تساوي 0.' },
      { q: 'هل يمكن أن تكون f(x) = 3 عند نقطة؟', o: ['نعم', 'لا، لأن الاحتمال لا يتجاوز 1'], a: 0, y: 'الكثافة ليست احتمالًا. المهم أن المساحة الكلية 1، مثل f = 4x³ عند x = 1.' },
      { q: 'f(x) = 4x³ على ]0, 1]. احسب P(X ≤ 2/3 | X > 1/3).', n: 3 / 16, t: .002, y: '(16/81 − 1/81) / (80/81) = 3/16' },
      { q: 'f(x) = x²(2x + 3)/2 على ]0, 1]. كم مساحتها الكلية؟', n: .75, t: .001, y: '3/4، فهي ليست كثافة كما كُتبت في التمرين 4.' }
    ],
    6: [
      { q: 'X ~ U([2, 10]). احسب P(X > 8).', n: .25, t: .001, y: '(10 − 8) / 8 = 1/4' },
      { q: 'للمتغير نفسه، احسب Var(X).', n: 64 / 12, t: .01, y: '8² / 12 = 5.33' },
      { q: 'X ~ Exp(0.2). احسب P(X ≤ 3).', n: .4512, t: .002, y: '1 − e^(−0.6) = 0.4512' },
      { q: 'X ~ Exp(0.2) وانتظرت 5 دقائق. ما احتمال أن تنتظر 3 أخرى على الأقل؟', n: .5488, t: .002, y: 'بلا ذاكرة: e^(−0.6) = 0.5488' },
      { q: 'N(m, σ): ما احتمال أن يقع X بين m − σ وm + σ تقريبًا (%)؟', n: 68.3, t: .8, y: 'القاعدة 68، 95، 99.7.' },
      { q: 'معدل المكالمات 0.2 في الدقيقة. ما قانون عددها في 10 دقائق؟', o: ['Poisson(2)', 'Exp(2)', 'Poisson(0.2)'], a: 0, y: '10 × 0.2 = 2، والعدد يتبع Poisson.' }
    ],
    7: [
      { q: 'جدول الدرس: 0.2, 0.3 / 0.1, 0.4. احسب P(X = 1 | Y = 1).', n: .4 / .7, t: .002, y: '0.4 / 0.7 = 0.5714' },
      { q: 'للجدول نفسه، احسب cov(X, Y).', n: .05, t: .0005, y: 'E[XY] − E[X]E[Y] = 0.4 − 0.5 × 0.7 = 0.05 (وليس 0.15).' },
      { q: 'TD4 تمرين 2: احسب E[X | Y = 2].', n: 1 / 3, t: .004, y: '(1 × 0.1) / 0.3 = 1/3' },
      { q: 'TD4 تمرين 3: احسب P(XY = 0).', n: 5 / 6, t: .004, y: '1 − P(X=1, Y=1) = 5/6' },
      { q: 'cov(X, Y) = 0. هل X وY مستقلان؟', o: ['نعم دائمًا', 'ليس بالضرورة'], a: 1, y: 'TD4 تمرين 1 مثال مضاد.' },
      { q: 'نردان مستقلان. احسب P(X + Y = 7).', n: 1 / 6, t: .002, y: '6 أزواج من 36' },
      { q: 'TD4 تمرين 1: احسب Var(X + Y).', n: 191 / 256, t: .003, y: '½ + 63/256 = 191/256 ≈ 0.746' }
    ]
  };
  const KEY = 'proba-sim-quiz-v1'; let S = {}; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  /* accepts 0.75, 0,75 and 3/4 */
  const value = v => { const [a, b] = String(v).replace(/,/g, '.').replace('%', '').replace('−', '-').split('/').map(parseFloat); return b === undefined ? a : a / b; };
  const right = c => Q[c].filter((q, i) => S[c + '-' + i] && S[c + '-' + i].ok).length;
  const bidi = s => s.replace(/[A-Za-z0-9αβσμλεŷΣΘΩ√½∅{[‖(|−][^\u0600-\u06ff،؟:]*[A-Za-z0-9)%‖²ⁿ³⁵₀₁₂|}\]½]/g, m => `<bdi dir="ltr">${m.replace(/</g, '&lt;')}</bdi>`);

  const toc = () => { $('#toc').innerHTML = CH.map(([t, d], i) => `<a href="#ch${i + 1}"><b>${i + 1}</b><strong>${t}</strong><em>${num(`${right(i + 1)}/${Q[i + 1].length}`)}</em><small>${d}</small></a>`).join(''); };
  $('#nav').innerHTML = `<a href="#home">الرئيسية</a>` + CH.map(([t], i) => `<a href="#ch${i + 1}">${i + 1}. ${t}</a>`).join('');

  function quiz(host) {
    const c = +host.dataset.quiz;
    host.innerHTML = `<h2>اختبر نفسك</h2><p class="score" aria-live="polite"></p><ol>${Q[c].map((q, i) => `<li data-i="${i}"><p>${bidi(q.q)}</p><div class="opts">${q.o ? q.o.map((o, k) => `<button type="button" data-k="${k}">${bidi(o)}</button>`).join('') : `<input id="q${c}-${i}" dir="ltr" inputmode="decimal" autocomplete="off" aria-label="جوابك" placeholder="…"><button type="button" class="go">تحقق</button>`}</div><div class="why" aria-live="polite"></div></li>`).join('')}</ol><div class="pager">${c > 1 ? `<a href="#ch${c - 1}">السابق: ${CH[c - 2][0]}</a>` : '<span></span>'}${c < CH.length ? `<a href="#ch${c + 1}">التالي: ${CH[c][0]}</a>` : '<a href="#home">العودة إلى الفهرس</a>'}</div>`;
    const show = (li, i) => { const q = Q[c][i], s = S[c + '-' + i]; if (!s) return; if (q.o) $$('button', li).forEach((b, k) => { b.className = k === s.v ? (s.ok ? 'ok' : 'no') : ''; }); else $('input', li).value = s.v; $('.why', li).innerHTML = (s.ok ? '<b>صحيح.</b> ' : '<b>ليس بعد.</b> ') + (s.ok ? bidi(q.y) : q.o ? 'جرّب اختيارًا آخر.' : 'راجع الصيغة وأعد الحساب، أو <button type="button" data-sol>أرني الحل</button>'); };
    const score = () => { $('.score', host).innerHTML = `أجبت صحيحًا عن ${num(right(c), 0)} من ${num(Q[c].length, 0)}. اكتب الجواب عددًا أو كسرًا، مثل 0.375 أو 3/8.`; };
    const answer = (li, v) => { const i = +li.dataset.i, q = Q[c][i]; S[c + '-' + i] = q.o ? { v, ok: v === q.a } : { v, ok: Math.abs(value(v) - q.n) <= q.t + 1e-9 }; save(); show(li, i); score(); toc(); };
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
