'use strict';
{
  const CH = [
    ['أساسيات قواعد البيانات', 'القيود، الجبر العلائقي، TD1، ACID'],
    ['SQL المتقدم', 'ترتيب التنفيذ، JOIN، RANK، ومختبر SQL لـ TP1 وTP2'],
    ['الدوال والإجراءات وTriggers', 'PL/pgSQL سطرًا سطرًا، TP3 محلول، المشروع كاملًا'],
    ['NoSQL وCAP', 'انقطاع الشبكة، العائلات الأربع، Graph في 3D'],
    ['MongoDB والوثائق', 'Pipeline، مختبر TP4 كاملًا، TD4 وTD5'],
    ['القواعد الموزعة', 'Shards وحلقة التجزئة في 3D، Quorum، 2PC'],
    ['قواعد البيانات في السحابة', 'IaaS وPaaS وSaaS في 3D، الاسترجاع، الأمن']
  ];
  /* o: options + a: index of the right one, or n: number + t: tolerance */
  const Q = {
    1: [
      { q: 'Student فيه 10 أسطر وEnrollment فيه 20. كم سطرًا في Student × Enrollment؟', n: 200, t: 0, y: 'الجداء الديكارتي: 10 × 20 = 200.' },
      { q: 'نضيف تسجيلًا برقم طالب غير موجود. أي قاعدة تُخرق؟', o: ['Entity integrity', 'Referential integrity', 'Domain constraint'], a: 1, y: 'المفتاح الأجنبي يجب أن يكون NULL أو يطابق مفتاحًا موجودًا.' },
      { q: 'ما العملية الجبرية المقابلة لـ `WHERE`؟', o: ['σ', 'π', '⋈'], a: 0, y: 'σ تختار الأسطر، وπ تختار الأعمدة.' },
      { q: 'الخادم تعطل بين الخصم والإضافة، ثم عاد الرصيدان كما كانا. أي خاصية عملت؟', o: ['Isolation', 'Durability', 'Atomicity'], a: 2, y: 'كل العمليات أو لا شيء: المعاملة الناقصة تُلغى.' },
      { q: 'كشف مجموعات حسابات تتشارك أجهزة وعناوين IP. أي نموذج؟', o: ['Relational', 'Graph', 'Key-value'], a: 1, y: 'السؤال عن المسارات والجيران، أي traversal.' },
      { q: 'أضفنا فهرسًا ولم نغيّر التطبيق. ما اسم هذه الخاصية؟', o: ['Physical independence', 'Logical independence'], a: 0, y: 'تغيّر المستوى الداخلي دون المستوى المفاهيمي.' }
    ],
    2: [
      { q: 'ما الذي يُنفَّذ أولًا؟', o: ['SELECT', 'HAVING', 'WHERE'], a: 2, y: 'الترتيب: FROM ثم WHERE ثم GROUP BY ثم HAVING ثم SELECT ثم ORDER BY.' },
      { q: 'علامات C02 هي 15 و13 و9. ما AVG بعد `WHERE Grade >= 10`؟', n: 14, t: .01, y: '9 حُذفت قبل الحساب: 28 / 2 = 14.' },
      { q: 'العلامات 18 و18 و15. ما RANK للعلامة 15؟', n: 3, t: 0, y: 'RANK يترك فراغًا بعد التعادل. أما DENSE_RANK فيعطي 2.' },
      { q: 'قسم بلا طلبة بعد LEFT JOIN. كم يعطي `COUNT(*)`؟', n: 1, t: 0, y: 'يوجد سطر واحد فيه NULL. استعمل `COUNT(s.StudentID)` لتحصل على 0.' },
      { q: 'من سجّل في DB01 وAI01 معًا: ما الشرط الصحيح بعد IN وGROUP BY؟', o: ["WHERE CourseID = 'DB01' AND CourseID = 'AI01'", 'HAVING COUNT(DISTINCT CourseID) = 2', 'HAVING COUNT(*) = 2'], a: 1, y: 'الطالب 101 سجّل في DB01 مرتين، فـ `COUNT(*)` يخدعك.' },
      { q: 'في جداول TD2، كم طالبًا لم يسجل في أي مقياس؟', n: 3, t: 0, y: 'الطلبة 104 و107 و109.' },
      { q: 'كيف تبحث عن علامة غير مسجلة؟', o: ['Grade = NULL', 'Grade IS NULL'], a: 1, y: 'المقارنة مع NULL تعطي UNKNOWN، وWHERE لا يقبل إلا TRUE.' }
    ],
    3: [
      { q: 'كيف نستدعي procedure؟', o: ['SELECT p(1);', 'CALL p(1);', 'EXECUTE FUNCTION p(1);'], a: 1, y: 'SELECT للدوال، وCALL للإجراءات.' },
      { q: 'credits_earned للطالب 3: له C01 (14، 5 credits) وC03 (18، 5 credits). كم؟', n: 10, t: 0, y: '5 + 5 = 10.' },
      { q: 'student_average لطالب غير موجود؟', o: ['خطأ', '0', 'NULL'], a: 2, y: 'AVG على لا شيء يعطي NULL، والاستعلام يتابع.' },
      { q: 'UPDATE لم يجد أي سطر. ماذا يفعل PostgreSQL؟', o: ['يعطي خطأ', 'لا شيء، وFOUND تصير false'], a: 1, y: 'لذلك نكتب IF NOT FOUND ثم RAISE EXCEPTION.' },
      { q: 'نريد رفض علامة غير صالحة قبل كتابتها. أي trigger؟', o: ['BEFORE', 'AFTER'], a: 0, y: 'BEFORE يرى NEW قبل الكتابة. والأبسط هنا CHECK.' },
      { q: 'UPDATE واحد يمس 3 أسطر مع FOR EACH ROW. كم مرة يعمل الـ trigger؟', n: 3, t: 0, y: 'مرة لكل سطر.' },
      { q: 'ما الذي يمنع إعارة النسخة نفسها مرتين في اللحظة نفسها؟', o: ['IF is_available(...)', 'UNIQUE INDEX ... WHERE returned_on IS NULL'], a: 1, y: 'الفحص قد تجتازه معاملتان معًا، والقيد لا.' }
    ],
    4: [
      { q: 'ماذا يعني NoSQL؟', o: ['No SQL', 'Not Only SQL'], a: 1, y: 'يكمل العلائقي ولا يلغيه.' },
      { q: 'أثناء انقطاع الشبكة، ما الاختيار الحقيقي في CAP؟', o: ['بين C وA', 'بين C وP', 'بين A وP'], a: 0, y: 'الانقطاع يحدث لا محالة، فـ P مفروضة.' },
      { q: 'رصيد حساب بنكي أثناء الانقطاع:', o: ['CP', 'AP'], a: 0, y: 'خطأ قصير أهون من رصيد خاطئ.' },
      { q: 'لماذا لا تجد Redis «كل المستعملين في Sétif»؟', o: ['لأنها بطيئة', 'لأن القيمة مغلقة والبحث بالمفتاح فقط'], a: 1, y: 'القاعدة لا تقرأ ما بداخل القيمة.' },
      { q: '10,000 محطة ترسل قراءة كل دقيقة. أي عائلة؟', o: ['Column-family', 'Graph', 'Document'], a: 0, y: 'كتابات ضخمة وسلاسل زمنية، والأسئلة معروفة مسبقًا.' },
      { q: '«أصدقاء أصدقاء أصدقاء»: كم self-join في SQL بعد الجدول الأول؟', n: 2, t: 0, y: '3 قفزات تحتاج الجدول 3 مرات، أي JOIN مرتين.' }
    ],
    5: [
      { q: 'Sara لها عنصران في enrollments. كم وثيقة تعطي بعد `$unwind`؟', n: 2, t: 0, y: 'وثيقة لكل عنصر. ومن مصفوفته فارغة يختفي.' },
      { q: 'شرطان على العنصر نفسه من المصفوفة. ماذا نستعمل؟', o: ['شرطين منفصلين', '$elemMatch', '$all'], a: 1, y: 'وإلا قد يحقق كل شرط عنصر مختلف، مثل Karim.' },
      { q: 'ما الذي يقابل HAVING؟', o: ['$match قبل $group', '$match بعد $group', '$project'], a: 1, y: 'ترتيب المراحل هو ترتيب التنفيذ.' },
      { q: 'مقال قد يصل إلى 10,000 تعليق. أين التعليقات؟', o: ['كلها في المقال', 'آخر 20 في المقال، والكل في مجموعة مستقلة', 'في وثيقة الكاتب'], a: 1, y: 'subset pattern: القراءة سريعة والوثيقة صغيرة.' },
      { q: 'حساس يرسل قراءة كل دقيقة، وكل قراءة 50 بايت. كم KB في اليوم؟', n: 72, t: 1, y: '1440 × 50 = 72,000 بايت.' },
      { q: 'في المتجر (بيانات TP5)، كم أنفق الزبون 2؟', n: 148800, t: 0, y: '132,000 + 13,000 + 3,800 = 148,800.' },
      { q: 'ما الذي تضمنه MongoDB ذريًا دون معاملة؟', o: ['تعديل وثيقة واحدة', 'تعديل وثيقتين', 'updateMany كاملة'], a: 0, y: 'لذلك نضع ما يتغير معًا في وثيقة واحدة.' }
    ],
    6: [
      { q: 'N = 3 وW = 2. ما أصغر R يضمن قراءة آخر قيمة؟', n: 2, t: 0, y: 'R + W > N، أي R > 1.' },
      { q: 'N = 5 وW = 3 وR = 3. كم نسخة معطلة نتحمل؟', n: 2, t: 0, y: '5 − 3 = 2.' },
      { q: 'N = 3 وW = 1 وR = 1، والكتابة وصلت نسخة واحدة. ما احتمال قراءة قيمة قديمة؟', n: 2 / 3, t: .01, y: 'نسختان قديمتان من ثلاث.' },
      { q: 'ENROLLMENT بلا عمود Department، ونريده في موقع طالبه. أي تجزئة؟', o: ['أفقية مشتقة', 'عمودية', 'Hash'], a: 0, y: 'semi-join: ENROLLMENT ⋉ STUDENT_CS.' },
      { q: 'لماذا AcademicYear مفتاح سيئ للـ sharding؟', o: ['قيمه كثيرة', 'كل كتابات السنة تذهب إلى shard واحد'], a: 1, y: 'hot spot، وقيم قليلة أيضًا.' },
      { q: 'المنسّق في 2PC مات بعد تصويت الجميع YES. ماذا يفعل المشاركون؟', o: ['COMMIT', 'ROLLBACK', 'ينتظرون مع الأقفال'], a: 2, y: 'هم in doubt: وعدوا ولا يعرفون القرار.' },
      { q: 'مات primary بعد COMMIT مؤكد، وضاعت الكتابة. ما نوع النسخ؟', o: ['Synchronous', 'Asynchronous'], a: 1, y: 'التأكيد سبق وصول التغيير إلى النسخة.' }
    ],
    7: [
      { q: 'من يثبّت تحديثات PostgreSQL في Amazon RDS؟', o: ['الزبون', 'المزوّد'], a: 1, y: 'RDS هو PaaS: المزوّد يدير DBMS والنظام.' },
      { q: 'من يقرر من يقرأ العلامات في PaaS؟', o: ['الزبون', 'المزوّد'], a: 0, y: 'البيانات والحقوق مسؤوليتك في كل النماذج.' },
      { q: 'تحتاج extension لا يوفرها أي مزوّد. ماذا تختار؟', o: ['IaaS', 'PaaS', 'SaaS'], a: 0, y: 'تحتاج تحكمًا كاملًا في التثبيت.' },
      { q: 'طالب رأى علامته القديمة بعد التصحيح بثوانٍ. من أين قرأ؟', o: ['Primary', 'Read replica', 'Standby'], a: 1, y: 'replica غير متزامنة. والـ standby لا يخدم القراءة.' },
      { q: 'DELETE بالخطأ في 10:42. إلى أي وقت تسترجع؟', o: ['02:00', '10:41', '10:43'], a: 1, y: 'snapshot ثم السجل حتى ما قبل الخطأ مباشرة.' },
      { q: 'teacher_app يعدّل العلامة عبر update_grade دون GRANT UPDATE. ما السبب؟', o: ['SECURITY DEFINER', 'RLS', 'TLS'], a: 0, y: 'الإجراء يعمل بحقوق مالكه، مع كل فحوصه.' }
    ]
  };
  const KEY = 'bdda-sim-quiz-v1'; let S = {}; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  /* accepts 0.75, 0,75 and 3/4 */
  const value = v => { const [a, b] = String(v).replace(/,/g, '.').replace('%', '').replace('−', '-').split('/').map(parseFloat); return b === undefined ? a : a / b; };
  const right = c => Q[c].filter((q, i) => S[c + '-' + i] && S[c + '-' + i].ok).length;
  const bidi = s => s.replace(/`([^`]+)`/g, (m, c) => `<code>${esc(c)}</code>`).split(/(<code>.*?<\/code>)/).map((p, i) => i % 2 ? p : p.replace(/[A-Za-z0-9(\/\[](?:[^\u0600-\u06ff،؟:.<]|\.(?=\d))*[A-Za-z0-9)%\]]/g, m => `<bdi dir="ltr">${m}</bdi>`)).join('');

  const toc = () => { $('#toc').innerHTML = CH.map(([t, d], i) => `<a href="#ch${i + 1}"><b>${i + 1}</b><strong>${t}</strong><em>${num(`${right(i + 1)}/${Q[i + 1].length}`)}</em><small>${d}</small></a>`).join(''); };
  $('#nav').innerHTML = `<a href="#home">الرئيسية</a>` + CH.map(([t], i) => `<a href="#ch${i + 1}">${i + 1}. ${t}</a>`).join('');

  function quiz(host) {
    const c = +host.dataset.quiz;
    host.innerHTML = `<h2>اختبر نفسك</h2><p class="score" aria-live="polite"></p><ol>${Q[c].map((q, i) => `<li data-i="${i}"><p>${bidi(q.q)}</p><div class="opts">${q.o ? q.o.map((o, k) => `<button type="button" data-k="${k}">${/[\u0600-\u06ff]/.test(o) ? bidi(o) : ltr(esc(o))}</button>`).join('') : `<input id="q${c}-${i}" dir="ltr" inputmode="decimal" autocomplete="off" aria-label="جوابك" placeholder="…"><button type="button" class="go">تحقق</button>`}</div><div class="why" aria-live="polite"></div></li>`).join('')}</ol><div class="pager">${c > 1 ? `<a href="#ch${c - 1}">السابق: ${CH[c - 2][0]}</a>` : '<span></span>'}${c < CH.length ? `<a href="#ch${c + 1}">التالي: ${CH[c][0]}</a>` : '<a href="#home">العودة إلى الفهرس</a>'}</div>`;
    const show = (li, i) => { const q = Q[c][i], s = S[c + '-' + i]; if (!s) return; if (q.o) $$('button', li).forEach((b, k) => { b.className = k === s.v ? (s.ok ? 'ok' : 'no') : ''; }); else $('input', li).value = s.v; $('.why', li).innerHTML = (s.ok ? '<b>صحيح.</b> ' : '<b>ليس بعد.</b> ') + (s.ok ? bidi(q.y) : q.o ? 'جرّب اختيارًا آخر.' : 'راجع الصيغة وأعد الحساب، أو <button type="button" data-sol>أرني الحل</button>'); };
    const score = () => { $('.score', host).innerHTML = `أجبت صحيحًا عن ${num(right(c), 0)} من ${num(Q[c].length, 0)}. الأسئلة الحسابية تقبل عددًا أو كسرًا.`; };
    const answer = (li, v) => { const i = +li.dataset.i, q = Q[c][i]; S[c + '-' + i] = q.o ? { v, ok: v === q.a } : { v, ok: Math.abs(value(v) - q.n) <= q.t + 1e-9 }; save(); show(li, i); score(); toc(); };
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
