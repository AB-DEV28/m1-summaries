'use strict';
const CODE = {
  td1: 'import pandas as pd\nimport matplotlib.pyplot as plt\n\nresponse_times = pd.Series([120, 135, 128, 140, 132, 125, 145, 138, 130, 300])\nprint(response_times.mean(), response_times.median())\nprint(response_times.mode().tolist())        # every value: no single mode\nprint(response_times.var(), response_times.std())   # n - 1\n\nq1, q3 = response_times.quantile([0.25, 0.75])\niqr = q3 - q1\nlow, high = q1 - 1.5 * iqr, q3 + 1.5 * iqr\nprint(q1, q3, iqr)\nprint(response_times[(response_times < low) | (response_times > high)])\nprint(response_times.skew(), response_times.kurt())   # excess kurtosis\n\nfig, axes = plt.subplots(1, 2, figsize=(9, 4))\naxes[0].hist(response_times, bins=8)\naxes[0].set(title="Response times", xlabel="ms", ylabel="Count")\naxes[1].boxplot(response_times)\naxes[1].set(title="Box plot", ylabel="ms")\nplt.show()',
  pca: 'import numpy as np\nimport matplotlib.pyplot as plt\n\nnames = ["Price", "Power", "Weight", "Consumption"]\ncars = [f"C{i}" for i in range(1, 9)]\nX = np.array([[12, 70, 950, 5.0], [16, 90, 1100, 5.6], [24, 120, 1350, 6.5],\n              [38, 150, 1900, 9.5], [28, 110, 2000, 9.0], [55, 280, 1300, 10.5],\n              [70, 250, 1850, 10.0], [30, 100, 1300, 3.8]])\n\nZ = (X - X.mean(axis=0)) / X.std(axis=0)      # divisor n, as in TD3\nR = Z.T @ Z / len(Z)\nvalues, vectors = np.linalg.eigh(R)\norder = np.argsort(values)[::-1]\nvalues, vectors = values[order], vectors[:, order]\nF = Z @ vectors\ncorr = vectors * np.sqrt(values)\nprint(values, 100 * values / values.sum())\n\nfig, axes = plt.subplots(1, 3, figsize=(15, 5))\naxes[0].plot(range(1, 5), values, marker="o")          # scree plot\naxes[0].axhline(1, linestyle="--")\naxes[0].set(title="Scree plot", xlabel="Axis", ylabel="Eigenvalue")\naxes[1].add_patch(plt.Circle((0, 0), 1, fill=False))   # correlation circle\nfor name, (x, y) in zip(names, corr[:, :2]):\n    axes[1].arrow(0, 0, x, y, head_width=0.03)\n    axes[1].annotate(name, (x, y))\naxes[1].set(title="Correlation circle", xlim=(-1.1, 1.1), ylim=(-1.1, 1.1), aspect="equal")\naxes[2].scatter(F[:, 0], F[:, 1])                      # individuals\nfor name, (x, y) in zip(cars, F[:, :2]):\n    axes[2].annotate(name, (x, y))\naxes[2].set(title="Individuals", xlabel="Axis 1", ylabel="Axis 2")\nplt.show()',
  ca: 'import numpy as np\n\nN = np.array([[60, 10, 30], [15, 55, 10], [20, 30, 30], [25, 15, 20]], dtype=float)\nP = N / N.sum()\nr, c = P.sum(axis=1), P.sum(axis=0)\nS = (P - np.outer(r, c)) / np.sqrt(np.outer(r, c))\nU, sigma, Vt = np.linalg.svd(S, full_matrices=False)\nk = min(N.shape) - 1\nvalues = sigma[:k] ** 2\nF = U[:, :k] * sigma[:k] / np.sqrt(r)[:, None]\nG = Vt.T[:, :k] * sigma[:k] / np.sqrt(c)[:, None]\n\nprint("chi2:", N.sum() * values.sum(), "inertia:", values.sum())\nprint("eigenvalues:", values, 100 * values / values.sum())\nprint("rows:", F.round(3), "columns:", G.round(3), sep="\\n")\nprint("row contributions %:", (100 * r[:, None] * F ** 2 / values).round(1), sep="\\n")'
};
{
  const CH = [
    ['الأنواع واختيار الطريقة', 'nominal أم ratio؟ ولوحة القرار'],
    ['الإحصاء الوصفي', 'المعدل والوسيط، n − 1، القيم الشاذة، TD1 كاملة'],
    ['الارتباط', 'Pearson وSpearman وKendall، والدلالة'],
    ['اختبار χ²', 'المشاهد والمنتظر في 3D، وCramér V'],
    ['ANOVA', 'بين المجموعات وداخلها، وTukey'],
    ['الانحدار', 'المربعات الصغرى في 3D، وVIF'],
    ['PCA', 'محور يدور، وغيمة تُسقط، ودائرة الارتباطات'],
    ['CA', 'أشكال الأسطر في مثلث، والخريطة'],
    ['MCA وFAMD', 'جدول Burt، تصحيح Benzécri، والبيانات المختلطة']
  ];
  const SHORT = ['الأنواع', 'الوصفي', 'الارتباط', 'χ²', 'ANOVA', 'الانحدار', 'PCA', 'CA', 'MCA/FAMD'];
  const MORE = [['solver', 'الحلّال'], ['train', 'المدرّب']];
  /* o: options + a: index of the right one, n: number + t: tolerance, or s: exact text */
  const Q = {
    1: [
      { q: 'ما نوع الرمز البريدي؟', o: ['كمّي منفصل', 'nominal', 'ordinal'], a: 1, y: 'رقم في الشكل، اسم في المعنى.' },
      { q: 'سلم Likert من 1 إلى 5 هو', o: ['ordinal', 'ratio', 'nominal'], a: 0, y: 'مرتب، والمسافات غير مضمونة التساوي.' },
      { q: 'لماذا 20°C ليست ضعف 10°C؟', o: ['لأنها ordinal', 'لا يوجد صفر حقيقي', 'خطأ في القياس'], a: 1, y: 'سلم interval: الفروق لها معنى، والنسب لا.' },
      { q: 'جدول تقاطع لمتغيرين نوعيين. أي اختبار؟', o: ['Pearson', 'χ²', 'ANOVA'], a: 1, y: 'أعداد في خانات: χ²، ثم CA لوصف العلاقة.' },
      { q: '«أي قرار نتخذ؟» هو تحليل', o: ['descriptive', 'diagnostic', 'prescriptive'], a: 2, y: 'الوصفي: ماذا حدث. والتشخيصي: لماذا.' },
      { q: 'أين نحسب معدل الـ scaler؟', o: ['على كل البيانات', 'على التدريب فقط', 'على الاختبار فقط'], a: 1, y: 'وإلا تسرّبت معلومات الاختبار إلى النموذج.' }
    ],
    2: [
      { q: 'TD1 Ex 1: ما الوسيط؟', n: 19, t: 0, y: 'القيمتان الوسطيان 18 و20.' },
      { q: 'TD1 Ex 2: ما CV بالمئة؟ (رقمان بعد الفاصلة)', n: 22.59, t: .02, y: '3.1623 / 14 = 22.59%.' },
      { q: 'TD1 Ex 3: ما الحد الأعلى للشذوذ؟', n: 30.5, t: 0, y: '20 + 1.5 × 7 = 30.5.' },
      { q: 'المعدل أكبر بكثير من الوسيط. الالتواء غالبًا', o: ['موجب', 'سالب', 'صفر'], a: 0, y: 'ذيل أيمن يجر المعدل.' },
      { q: 'لماذا نقسم على n − 1؟', o: ['لتسهيل الحساب', 'لأن القسمة على n تعطي تقديرًا ناقصًا في المعدل', 'لأن القيم أقل بواحد'], a: 1, y: 'المعدل محسوب من العينة نفسها، فهي قريبة منه أكثر من اللازم.' },
      { q: 'TD1 Ex 6: ما Cov(x, y) بأوزان 1/7؟ (3 أرقام)', n: 1.143, t: .002, y: '8 / 7.' }
    ],
    3: [
      { q: 'TD2 Ex 2: ما Σd²؟', n: 10, t: 0, y: 'عشرة فروق، كل منها 1 أو −1.' },
      { q: 'العلاقة Y = X² على مجال متناظر حول 0. ما r؟', n: 0, t: .001, y: 'علاقة تامة لكنها غير خطية.' },
      { q: 'r = 0.80. كم % من التباين يفسره المستقيم؟', n: 64, t: .01, y: 'R² = 0.64.' },
      { q: 'بيانات مرتبة أو فيها قيمة شاذة. نفضّل', o: ['Pearson', 'Spearman'], a: 1, y: 'الشاذة تؤثر في رتبتها فقط.' },
      { q: 'مثال المحاضرة: r = 0.90 وn = 5. ما t؟', n: 3.58, t: .02, y: '0.9 × √(3/0.19).' },
      { q: 'p = 0.03 تعني', o: ['احتمال أن H₀ صحيحة 3%', 'احتمال نتيجة بهذا التطرف لو كانت H₀ صحيحة 3%', 'العلاقة قوية'], a: 1, y: 'ولا تقول شيئًا عن قوة العلاقة.' }
    ],
    4: [
      { q: 'جدول 3 × 2. كم df؟', n: 2, t: 0, y: '(3−1)(2−1).' },
      { q: 'مجموع سطر 60 وعمود 70 والمجموع 120. ما E؟', n: 35, t: 0, y: '60 × 70 / 120.' },
      { q: 'TD2 S.Ex 3: ‏p = 0.0516. القرار عند 5%؟', o: ['نرفض H₀', 'لا نرفض H₀', 'أثبتنا الاستقلال'], a: 1, y: 'عدم الرفض ليس إثباتًا.' },
      { q: 'ضربنا كل الخانات في 10. ماذا يحدث لـ V؟', o: ['يتضاعف 10 مرات', 'لا يتغير', 'ينقص'], a: 1, y: 'χ² هو الذي يتضاعف 10 مرات.' },
      { q: 'TD2 Ex 3: ما Cramér V؟ (رقمان)', n: .41, t: .006, y: '√(30/180) = 0.408.' },
      { q: 'قيم متوقعة صغيرة في جدول 2 × 2. البديل', o: ['Fisher', 'Tukey', 'Welch'], a: 0, y: 'اختبار دقيق لا يعتمد على التقريب.' }
    ],
    5: [
      { q: 'مثال المحاضرة: SSB = 14 وSSW = 6، و3 مجموعات من 3. ما F؟', n: 7, t: 0, y: '(14/2) / (6/6).' },
      { q: 'وما η² في المثال نفسه؟', n: .7, t: .001, y: '14 / 20.' },
      { q: 'ANOVA دالة. هل كل المعدلات مختلفة؟', o: ['نعم', 'ليس بالضرورة'], a: 1, y: 'معدل واحد مختلف يكفي. نحتاج Tukey.' },
      { q: 'خطر الإنذار الكاذب مع 3 اختبارات t عند 5% (بالمئة)', n: 14.3, t: .3, y: '1 − 0.95³ = 14.3%.' },
      { q: 'تباينات غير متساوية. نستعمل', o: ['Welch ANOVA', 'χ²', 'Pearson'], a: 0, y: 'ثم Games–Howell للمقارنات.' },
      { q: 'مثال الشرائح (A وB وC): ما F الصحيحة؟', n: 89.33, t: .05, y: 'SSW = 84.4 وليس 123.2 كما في الشريحة.' }
    ],
    6: [
      { q: 'TD2 Ex 5: ‏Sxy = 204 وSxx = 42. ما الميل؟ (3 أرقام)', n: 4.857, t: .002, y: '34/7.' },
      { q: 'TD2 Ex 5: التنبؤ عند X = 10؟ (رقمان)', n: 58.86, t: .02, y: 'وهو خارج المجال المرصود.' },
      { q: 'مستقيم OLS يمر دائمًا بـ', o: ['الأصل', 'نقطة المعدلات', 'أول نقطة'], a: 1, y: 'لأن b₀ = ȳ − b₁x̄.' },
      { q: 'أضفنا متغيرًا بلا فائدة. ماذا يحدث لـ R²؟', o: ['ينقص', 'لا ينقص أبدًا', 'يصبح سالبًا'], a: 1, y: 'لذلك نستعمل R² المعدلة.' },
      { q: 'R²ⱼ = 0.9. ما VIF؟', n: 10, t: .01, y: '1 / 0.1.' },
      { q: 'TD2 Ex 6: لماذا معامل العمر سالب؟', o: ['العمر يقلل الإقامة', 'multicollinearity', 'خطأ في البيانات'], a: 1, y: 'VIF = 34، والمعامل غير دال.' }
    ],
    7: [
      { q: 'PCA مختزل على 4 متغيرات. ما مجموع λ؟', n: 4, t: 0, y: 'أثر R هو p.' },
      { q: 'TD3 S.Ex 2: ‏r = 0.9872. كم % للمحور 1؟ (رقمان)', n: 99.36, t: .02, y: '1.9872 / 2.' },
      { q: 'الطالب C: ‏cos² على المستوى 0.56. إذن', o: ['صنع المحور', 'موقعه على الخريطة لا يُعتمد عليه', 'هو قيمة شاذة'], a: 1, y: 'وهو أيضًا قريب من الأصل.' },
      { q: 'السيارات دون اختزال: 96.6% للمحور 1. هل هو أفضل؟', o: ['نعم، نسبة أعلى', 'لا، المحور هو الوزن بالكيلوغرام'], a: 1, y: 'وحدة القياس هي التي قررت.' },
      { q: 'TD3 Ex 1: كم مساهمة الطالب E في المحور 1 بالمئة؟', n: 40.8, t: .2, y: '100 × 2.67² / (6 × 2.909).' },
      { q: 'إشارات محورك عكس إشارات زميلك', o: ['أحدكما مخطئ', 'الحلان صحيحان'], a: 1, y: 'v و−v متجهان ذاتيان لنفس λ.' }
    ],
    8: [
      { q: 'TD3 Ex 3: ‏χ² = 81.305 وn = 320. ما القصور الكلي؟ (3 أرقام)', n: .254, t: .001, y: '81.305 / 320.' },
      { q: 'جدول 12 × 6. كم محورًا على الأكثر؟', n: 5, t: 0, y: 'min(11, 5).' },
      { q: 'شكل Mathematics للعمود Textbook؟ (رقمان)', n: .69, t: .003, y: '55 / 80 = 0.6875.' },
      { q: 'لماذا نقسم على cⱼ في مسافة χ²؟', o: ['حتى يكون للأعمدة النادرة وزن', 'لتصغير الأرقام', 'لأن المجموع 1'], a: 0, y: 'ولهذا قد تسيطر الفئات النادرة جدًا.' },
      { q: 'نقطة سطر قريبة من نقطة عمود. المسافة بينهما', o: ['مسافة χ²', 'لا تُفسَّر مباشرة'], a: 1, y: 'ارجع إلى الأشكال والمساهمات.' },
      { q: 'خريطة على شكل قوس لفئات مرتبة', o: ['أثر Guttman', 'قيمة شاذة', 'خطأ حساب'], a: 0, y: 'المحور 2 دالة في المحور 1 تقريبًا.' }
    ],
    9: [
      { q: 'TD3 Ex 4: ‏Q = 3 وJ = 8. ما القصور الكلي؟ (3 أرقام)', n: 1.667, t: .002, y: '(8 − 3) / 3.' },
      { q: 'ما عتبة Benzécri عندما Q = 4؟', n: .25, t: 0, y: '1/Q.' },
      { q: 'مجموع كل سطر في الجدول المنفصل التام مع Q = 3', n: 3, t: 0, y: 'فئة واحدة لكل متغير.' },
      { q: 'TD3 Ex 5: القصور الكلي (Pagès)؟', n: 5, t: 0, y: '2 + 1 + 2.' },
      { q: '300 زبون: العمر والدخل والجنس والمدينة. الطريقة؟', o: ['PCA', 'MCA', 'FAMD'], a: 2, y: 'خليط في جدول واحد.' },
      { q: 'المتغير القارة في PCA على بلدان', o: ['نرمّزه 1 إلى 5 ونضيفه', 'نستعمله كتكميلي', 'نحذف البلدان'], a: 1, y: 'يلوّن الخريطة ولا يؤثر في المحاور.' }
    ]
  };
  const KEY = 'ad-sim-quiz-v1'; let S = {}; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  /* accepts 0.75, 0,75 and 3/4 */
  const value = v => { const [a, b] = String(v).replace(/,/g, '.').replace('%', '').replace('−', '-').split('/').map(parseFloat); return b === undefined ? a : a / b; };
  const right = c => Q[c].filter((q, i) => S[c + '-' + i] && S[c + '-' + i].ok).length;
  const bidi = s => s.replace(/`([^`]+)`/g, (m, c) => `<code>${esc(c)}</code>`).split(/(<code>.*?<\/code>)/).map((p, i) => i % 2 ? p : p.replace(/[A-Za-z0-9(\/\[](?:[^\u0600-\u06ff،؟:.<]|\.(?=\d))*[A-Za-z0-9)%\]]/g, m => `<bdi dir="ltr">${m}</bdi>`)).join('');

  const toc = () => { $('#toc').innerHTML = CH.map(([t, d], i) => `<a href="#ch${i + 1}"><b>${i + 1}</b><strong>${t}</strong><em>${num(`${right(i + 1)}/${Q[i + 1].length}`)}</em><small>${d}</small></a>`).join(''); };
  $('#nav').innerHTML = `<a href="#home">الرئيسية</a>` + SHORT.map((t, i) => `<a href="#ch${i + 1}">${i + 1}. ${t}</a>`).join('') + MORE.map(([k, t]) => `<a href="#${k}">${t}</a>`).join('');

  function quiz(host) {
    const c = +host.dataset.quiz;
    host.innerHTML = `<h2>اختبر نفسك</h2><p class="score" aria-live="polite"></p><ol>${Q[c].map((q, i) => `<li data-i="${i}"><p>${bidi(q.q)}</p><div class="opts">${q.o ? q.o.map((o, k) => `<button type="button" data-k="${k}">${/[\u0600-\u06ff]/.test(o) ? bidi(o) : ltr(esc(o))}</button>`).join('') : `<input id="q${c}-${i}" dir="ltr" inputmode="decimal" autocomplete="off" aria-label="جوابك" placeholder="…"><button type="button" class="go">تحقق</button>`}</div><div class="why" aria-live="polite"></div></li>`).join('')}</ol><div class="pager">${c > 1 ? `<a href="#ch${c - 1}">السابق: ${CH[c - 2][0]}</a>` : '<span></span>'}${c < CH.length ? `<a href="#ch${c + 1}">التالي: ${CH[c][0]}</a>` : '<a href="#train">إلى المدرّب</a>'}</div>`;
    const show = (li, i) => { const q = Q[c][i], s = S[c + '-' + i]; if (!s) return; if (q.o) $$('button', li).forEach((b, k) => { b.className = k === s.v ? (s.ok ? 'ok' : 'no') : ''; }); else $('input', li).value = s.v; $('.why', li).innerHTML = (s.ok ? '<b>صحيح.</b> ' : '<b>ليس بعد.</b> ') + (s.ok ? bidi(q.y) : q.o ? 'جرّب اختيارًا آخر.' : 'أعد الحساب، أو <button type="button" data-sol>أرني الحل</button>'); };
    const score = () => { $('.score', host).innerHTML = `أجبت صحيحًا عن ${num(right(c), 0)} من ${num(Q[c].length, 0)}. اكتب العدد فقط، مثل <bdi dir="ltr">0.94</bdi>.`; };
    const answer = (li, v) => { const i = +li.dataset.i, q = Q[c][i]; S[c + '-' + i] = q.o ? { v, ok: v === q.a } : q.s ? { v, ok: v.replace(/\s/g, '') === q.s } : { v, ok: Math.abs(value(v) - q.n) <= q.t + 1e-9 }; save(); show(li, i); score(); toc(); };
    host.onclick = e => { const b = e.target.closest('button'); if (!b) return; const li = b.closest('li'); if ('sol' in b.dataset) $('.why', li).innerHTML = bidi(Q[c][li.dataset.i].y); else if (b.dataset.k) answer(li, +b.dataset.k); else if ($('input', li).value.trim()) answer(li, $('input', li).value.trim()); };
    host.onkeydown = e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.value.trim()) answer(e.target.closest('li'), e.target.value.trim()); };
    $$('li', host).forEach((li, i) => show(li, i)); score();
  }

  /* program listings with a copy button */
  $$('[data-code]').forEach(e => { const lab = e.dataset.only || 'انسخ الكود'; e.innerHTML = `${e.dataset.only ? '' : `<pre>${esc(CODE[e.dataset.code])}</pre>`}<button type="button" class="copy">${lab}</button>`; const b = $('button', e); b.onclick = () => navigator.clipboard.writeText(CODE[e.dataset.code]).then(() => { b.textContent = 'تم النسخ'; }, () => { b.textContent = 'حدد الكود وانسخه يدويًا'; }).then(() => setTimeout(() => { b.textContent = lab; }, 1800)); });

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
  /* buttons that open an exercise in the solver */
  document.addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (!b) return; const [m, x] = b.dataset.open.split('|'); location.hash = '#solver'; let k = 0; const t = setInterval(() => { if (window.openSolver) { clearInterval(t); openSolver(m, x); scrollTo(0, 0); } else if (++k > 60) clearInterval(t); }, 50); });
  toc(); addEventListener('hashchange', route); route(true);
  if (document.fonts) document.fonts.ready.then(() => onTheme.forEach(f => f()));
}
