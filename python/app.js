'use strict';
{
  const CH = [
    ['أساسيات Python', 'متتبّع كود سطرًا بسطر، الشرائح، الدوال، الأخطاء'],
    ['Pandas', 'loc وiloc، الأقنعة، groupby في 3D، القيم المفقودة'],
    ['NumPy', 'broadcasting وaxis في 3D، view أم copy'],
    ['الملفات وقواعد البيانات', 'المسارات، CSV وترميزه، JSON، ‏SQLite'],
    ['الرسوم البيانية', 'أي رسم لأي سؤال، والبيانات نفسها في 3D'],
    ['معالجة النصوص', 'مختبر regex، و‎.str، والوثائق أسهم في 3D'],
    ['البرمجة الكائنية', 'الكائنات في الذاكرة، property، البحث عن الدالة'],
    ['الوحدات والحزم', 'ماذا يحدث عند import، والبيئة المعزولة']
  ];
  const SHORT = ['أساسيات', 'Pandas', 'NumPy', 'الملفات', 'الرسوم', 'النصوص', 'OOP', 'الحزم'];
  const MORE = [['labo', 'المختبر'], ['project', 'المشروع']];
  /* o: options + a: index of the right one, n: number + t: tolerance, or s: exact text */
  const Q = {
    1: [
      { q: 'كم تساوي `17 % 5`؟', n: 2, t: 0, y: '17 = 5 × 3 + 2.' },
      { q: 'كم تساوي `-17 // 5`؟', n: -4, t: 0, y: 'القسمة الصحيحة تقرّب إلى الأسفل: 3.4 بالسالب تصبح 4 بالسالب.' },
      { q: '`a = [1, 2]` ثم `b = a` ثم `b.append(3)`. ماذا يطبع `print(a)`؟', o: ['[1, 2]', '[1, 2, 3]', 'خطأ'], a: 1, y: 'الاسمان يشيران إلى القائمة نفسها. للنسخ: `a.copy()`.' },
      { q: 'ما نتيجة `"18" + 4`؟', o: ['22', '"184"', 'TypeError'], a: 2, y: 'Python لا تخمّن. اكتب `int("18") + 4`.' },
      { q: 'كم عنصرًا في `[10, 20, 30, 40, 50][1:4]`؟', n: 3, t: 0, y: 'الفهارس 1 و2 و3. النهاية غير داخلة.' },
      { q: 'أي جزء ينفذ دائمًا، حدث خطأ أم لا؟', o: ['else', 'except', 'finally'], a: 2, y: 'else ينفذ عند عدم وجود خطأ فقط.' }
    ],
    2: [
      { q: 'كم سطرًا يعيد `df.loc[1:4]` إذا كان الفهرس من 0 إلى 7؟', n: 4, t: 0, y: 'loc تأخذ النهاية: 1 و2 و3 و4.' },
      { q: 'وكم سطرًا يعيد `df.iloc[1:4]`؟', n: 3, t: 0, y: 'iloc مثل شرائح Python: 1 و2 و3.' },
      { q: 'أي كتابة صحيحة لشرطين؟', o: ['df[df.a > 3 and df.b < 5]', 'df[(df.a > 3) & (df.b < 5)]', 'df[df.a > 3 & df.b < 5]'], a: 1, y: 'and لا تعمل على عمود كامل، و& أولويتها قبل المقارنة، فالأقواس واجبة.' },
      { q: 'السلسلة 2: ما معدل نقاط الفوج A (78 و92 و65 و88)؟', n: 80.75, t: .001, y: '323 / 4 = 80.75.' },
      { q: 'عمود فيه 78 وNone و65 و84. ما نوعه في Pandas؟', o: ['int64', 'float64', 'str'], a: 1, y: 'المفقود يصبح NaN، وهي قيمة float، فيتحول العمود كله.' },
      { q: 'ماذا يفعل `index=False` في to_csv؟', o: ['يحذف السطر الأول', 'لا يكتب أسماء الأسطر في الملف', 'لا يكتب أسماء الأعمدة'], a: 1, y: 'دونه يظهر عمود زائد اسمه Unnamed: 0 عند إعادة القراءة.' }
    ],
    3: [
      { q: 'ما شكل نتيجة جمع مصفوفتين شكلاهما `(2, 1)` و`(1, 3)`؟', o: ['(2, 3)', '(3, 2)', 'خطأ'], a: 0, y: 'كل بعد طوله 1 يتمدد إلى الآخر.' },
      { q: 'هل يمكن جمع `(3, 2)` مع `(3,)`؟', o: ['نعم', 'لا'], a: 1, y: 'نقارن من اليمين: 2 مع 3، مختلفان ولا أحدهما 1.' },
      { q: 'مصفوفة شكلها `(3, 2)`. كم قيمة في `m.mean(axis=0)`؟', n: 2, t: 0, y: 'المحور 0 (الأسطر) يختفي، ويبقى عمودان.' },
      { q: '`v = a[1:3]` ثم `v[0] = 99`. هل تتغير a؟', o: ['نعم، الشريحة view', 'لا، الشريحة نسخة'], a: 0, y: 'أما `a[[1, 2]]` فهي نسخة.' },
      { q: 'في `np.arange(12).reshape(2, -1)`، كم عمودًا؟', n: 6, t: 0, y: '12 / 2 = 6. و-1 تعني «احسبها».' },
      { q: 'ما `np.where(np.array([55, 72]) >= 60, "pass", "retry")`؟', o: ["['pass' 'retry']", "['retry' 'pass']", '72'], a: 1, y: '55 أقل من 60 فتأخذ القيمة الثانية.' }
    ],
    4: [
      { q: 'من أين يبدأ المسار النسبي؟', o: ['من مجلد ملف الكود', 'من مجلد التشغيل (cwd)', 'من سطح المكتب'], a: 1, y: 'اطبع `Path.cwd()` لتعرفه.' },
      { q: 'بعد `json.load`، ما نوع `true`؟', o: ['str', 'bool', 'int'], a: 1, y: 'تصبح True في Python.' },
      { q: 'مع `csv.DictReader`، ما نوع القيمة 18.4؟', o: ['float', 'str'], a: 1, y: 'وحدة csv لا تخمّن الأنواع. استعمل `float(...)` أو Pandas.' },
      { q: 'ماذا يفعل `with connection:` إذا حدث خطأ داخله؟', o: ['commit', 'rollback', 'يغلق الاتصال'], a: 1, y: 'ولا يغلق الاتصال في الحالتين.' },
      { q: 'لماذا نكتب `?` بدل f-string؟', o: ['لأنها أقصر', 'حتى لا تُقرأ القيمة كأوامر SQL', 'لأن SQLite لا تقبل النصوص'], a: 1, y: 'وتحل أيضًا مشكلة الأسماء التي فيها علامة اقتباس.' },
      { q: 'السلسلة 4: ما معدل القراءات 18.4 و19.1 و20.0؟ (برقمين بعد الفاصلة)', n: 19.17, t: .006, y: '57.5 / 3 = 19.1667.' }
    ],
    5: [
      { q: 'أي رسم لتطور الزوار مع الأيام؟', o: ['line', 'histogram', 'box'], a: 0, y: 'للمحور الأفقي ترتيب زمني.' },
      { q: 'ماذا يعرض `sns.barplot` افتراضيًا؟', o: ['عدد القيم', 'المعدل', 'المجموع'], a: 1, y: 'مع مجال ثقة. للعدد: countplot.' },
      { q: 'إيراد North: ‏80 و95 و90 و120. ما المعدل؟', n: 96.25, t: .001, y: '385 / 4 = 96.25.' },
      { q: 'في `fig, axes = plt.subplots(2, 2)`، كيف نصل إلى الرسم أعلى اليمين؟', o: ['axes[1]', 'axes[0, 1]', 'axes[1, 0]'], a: 1, y: 'السطر أولًا ثم العمود.' },
      { q: 'متى نستدعي savefig؟', o: ['قبل show', 'بعد show'], a: 0, y: 'بعد show قد تُحفظ ورقة فارغة.' },
      { q: 'إيراد North: ما الوسيط للقيم 80 و95 و90 و120؟', n: 92.5, t: .001, y: 'بعد الترتيب: 80 و90 و95 و120. الوسيط (90 + 95) / 2.' }
    ],
    6: [
      { q: 'ماذا يعيد `"abc".find("z")`؟', n: -1, t: 0, y: 'وليس خطأ. الدالة `index` هي التي تعطي خطأ.' },
      { q: 'كم نتيجة يعيد `re.findall(r"sensor-\\d{2}", "sensor-07 sensor-12 sensor-A3")`؟', n: 2, t: 0, y: 'sensor-A3 لا يطابق لأن A ليست رقمًا.' },
      { q: 'أي دالة تفحص النص كله؟', o: ['search', 'findall', 'fullmatch'], a: 2, y: 'search ترضى بمطابقة في أي مكان.' },
      { q: 'لماذا نكتب `if match` قبل `match.group()`؟', o: ['للسرعة', 'لأن search قد تعيد None'], a: 1, y: 'None ليس له group، فيقع AttributeError.' },
      { q: 'الوثائق: warm day، ‏warm sunny day، ‏cold night. كم كلمة في المعجم؟', n: 5, t: 0, y: 'cold وday وnight وsunny وwarm.' },
      { q: 'في TF-IDF، أي كلمة وزنها أكبر في الوثيقة الثانية؟', o: ['warm', 'sunny', 'day'], a: 1, y: 'توجد في وثيقة واحدة فقط: 0.681 مقابل 0.518.' }
    ],
    7: [
      { q: 'متى تُستدعى `__init__`؟', o: ['عند تعريف الـ class', 'عند إنشاء كائن', 'عند print'], a: 1, y: 'كل `Sensor("North")` يستدعيها.' },
      { q: 'أين نضع القائمة ليكون لكل كائن قائمته؟', o: ['في جسم الـ class', 'في __init__ مع self'], a: 1, y: 'في جسم الـ class يشترك فيها كل الكائنات.' },
      { q: 'Experiment يحمل Sensor. ما هذه العلاقة؟', o: ['inheritance', 'composition'], a: 1, y: 'علاقة «عنده».' },
      { q: 'ماذا تفعل `super().__init__(name)`؟', o: ['تنشئ كائنًا ثانيًا', 'تستدعي تهيئة الأب على الكائن نفسه'], a: 1, y: 'فيبقى كود التهيئة المشترك في مكان واحد.' },
      { q: 'ما أدنى حرارة تقبلها Reading؟', n: -273.15, t: .001, y: 'الشرط هو `value < -273.15`، فالقيمة نفسها مقبولة.' },
      { q: 'كائن بلا أب مشترك يعمل في الحلقة لأنه يملك describe. ما اسم هذا؟', o: ['override', 'duck typing', 'property'], a: 1, y: 'المهم ما يستطيع فعله، لا نوعه.' }
    ],
    8: [
      { q: 'استوردنا الوحدة نفسها مرتين. كم مرة يُنفذ كودها؟', n: 1, t: 0, y: 'المرة الثانية من sys.modules.' },
      { q: 'ما قيمة `__name__` في الملف الذي شغّلته مباشرة؟', s: '__main__', y: 'وعند import تكون اسم الوحدة.' },
      { q: 'في labtools/analysis/summary.py، إلى أين يشير `..cleaning`؟', o: ['labtools/cleaning.py', 'labtools/analysis/cleaning.py'], a: 0, y: 'نقطة للحزمة الحالية، ونقطتان للأب.' },
      { q: 'ما الملف الذي يجعل المجلد حزمة عادية؟', o: ['main.py', '__init__.py', 'setup.py'], a: 1, y: 'ويصلح أيضًا لعرض واجهة الحزمة.' },
      { q: 'لماذا `python -m pip` بدل `pip`؟', o: ['أسرع', 'ليثبّت في Python التي تشغّلها فعلًا'], a: 1, y: 'قد يكون pip تابعًا لتثبيت آخر.' },
      { q: 'ما الأمر الذي يثبّت كل ما في requirements.txt؟', o: ['pip freeze', 'pip install -r requirements.txt', 'pip show'], a: 1, y: 'freeze تكتب القائمة، وinstall -r تقرؤها.' }
    ]
  };
  const KEY = 'pyds-sim-quiz-v1'; let S = {}; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  /* accepts 0.75, 0,75 and 3/4 */
  const value = v => { const [a, b] = String(v).replace(/,/g, '.').replace('%', '').replace('−', '-').split('/').map(parseFloat); return b === undefined ? a : a / b; };
  const right = c => Q[c].filter((q, i) => S[c + '-' + i] && S[c + '-' + i].ok).length;
  const bidi = s => s.replace(/`([^`]+)`/g, (m, c) => `<code>${esc(c)}</code>`).split(/(<code>.*?<\/code>)/).map((p, i) => i % 2 ? p : p.replace(/[A-Za-z0-9(\/\[](?:[^\u0600-\u06ff،؟:.<]|\.(?=\d))*[A-Za-z0-9)%\]]/g, m => `<bdi dir="ltr">${m}</bdi>`)).join('');

  const toc = () => { $('#toc').innerHTML = CH.map(([t, d], i) => `<a href="#ch${i + 1}"><b>${i + 1}</b><strong>${t}</strong><em>${num(`${right(i + 1)}/${Q[i + 1].length}`)}</em><small>${d}</small></a>`).join(''); };
  $('#nav').innerHTML = `<a href="#home">الرئيسية</a>` + SHORT.map((t, i) => `<a href="#ch${i + 1}">${i + 1}. ${t}</a>`).join('') + MORE.map(([k, t]) => `<a href="#${k}">${t}</a>`).join('');

  function quiz(host) {
    const c = +host.dataset.quiz;
    host.innerHTML = `<h2>اختبر نفسك</h2><p class="score" aria-live="polite"></p><ol>${Q[c].map((q, i) => `<li data-i="${i}"><p>${bidi(q.q)}</p><div class="opts">${q.o ? q.o.map((o, k) => `<button type="button" data-k="${k}">${/[\u0600-\u06ff]/.test(o) ? bidi(o) : ltr(esc(o))}</button>`).join('') : `<input id="q${c}-${i}" dir="ltr" inputmode="decimal" autocomplete="off" aria-label="جوابك" placeholder="…"><button type="button" class="go">تحقق</button>`}</div><div class="why" aria-live="polite"></div></li>`).join('')}</ol><div class="pager">${c > 1 ? `<a href="#ch${c - 1}">السابق: ${CH[c - 2][0]}</a>` : '<span></span>'}${c < CH.length ? `<a href="#ch${c + 1}">التالي: ${CH[c][0]}</a>` : '<a href="#labo">إلى المختبر</a>'}</div>`;
    const show = (li, i) => { const q = Q[c][i], s = S[c + '-' + i]; if (!s) return; if (q.o) $$('button', li).forEach((b, k) => { b.className = k === s.v ? (s.ok ? 'ok' : 'no') : ''; }); else $('input', li).value = s.v; $('.why', li).innerHTML = (s.ok ? '<b>صحيح.</b> ' : '<b>ليس بعد.</b> ') + (s.ok ? bidi(q.y) : q.o ? 'جرّب اختيارًا آخر.' : 'أعد الحساب، أو <button type="button" data-sol>أرني الحل</button>'); };
    const score = () => { $('.score', host).innerHTML = `أجبت صحيحًا عن ${num(right(c), 0)} من ${num(Q[c].length, 0)}. اكتب العدد فقط، مثل <bdi dir="ltr">80.75</bdi>.`; };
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
  toc(); addEventListener('hashchange', route); route(true);
  if (document.fonts) document.fonts.ready.then(() => onTheme.forEach(f => f()));
}
