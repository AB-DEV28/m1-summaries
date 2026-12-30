'use strict';
{
  const CH = [
    ['التعقيد', 'Big O، الحلقات، أسوأ حالة، Master theorem في 3D'],
    ['بنى البيانات', 'AVL وRed-Black خطوة بخطوة، Hash table في 3D'],
    ['النصوص والضغط', 'KMP، Boyer–Moore، Rabin–Karp، Huffman، LZW'],
    ['أساليب التصميم', 'Strassen وKnapsack في 3D، Greedy، الاحتمالات'],
    ['أصناف المسائل', 'P وNP، SAT على مكعب، Hamiltonian في 3D، الاختزال']
  ];
  /* o: options + a: index of the right one, or n: number + t: tolerance */
  const Q = {
    1: [
      { q: 'نريد 2n + 15 ≤ 3n. ما أصغر n₀؟', n: 15, t: 0, y: '2n + 15 ≤ 3n تعني n ≥ 15.' },
      { q: 'T(n) = 9T(n/3) + n. ما الحل؟', o: ['Θ(n)', 'Θ(n log n)', 'Θ(n²)', 'Θ(n³)'], a: 2, y: 'log₃ 9 = 2 > k = 1، إذن الحالة 1: Θ(n²).' },
      { q: 'T(n) = 3T(n/4) + n log n. ما الحل؟', o: ['Θ(n log n)', 'Θ(n log² n)', 'Θ(n^0.79)'], a: 0, y: 'log₄ 3 ≈ 0.79 < 1، إذن الحالة 3 مع p = 1: Θ(n log n).' },
      { q: 'هل 2^(2n) = O(2ⁿ)؟', o: ['نعم', 'لا'], a: 1, y: '2^(2n) = 2ⁿ · 2ⁿ، فلا يوجد ثابت c ≥ 2ⁿ لكل n.' },
      { q: 'Insertion sort على مصفوفة معكوسة من 8 عناصر. كم مقارنة؟', n: 28, t: 0, y: '1 + 2 + … + 7 = 8 × 7 / 2 = 28' },
      { q: 'for i in range(n): for j in range(i + 1): op() مع n = 10. كم مرة تُنفذ op؟', n: 55, t: 0, y: 'n(n + 1)/2 = 55' },
      { q: 'T(n) = 2T(n/2) + n/log n. ما الحل؟', o: ['Θ(n)', 'Θ(n log log n)', 'Θ(n log n)'], a: 1, y: 'log₂ 2 = k = 1 وp = −1، إذن Θ(n log log n).' }
    ],
    2: [
      { q: 'ندرج 30, 10, 20 في AVL فارغة. ما الحالة؟', o: ['LL', 'RR', 'LR', 'RL'], a: 2, y: '30 ثقيلة يسارًا، وابنها 10 ثقيل يمينًا.' },
      { q: 'ما أقل عدد عقد في AVL ارتفاعها 4؟', n: 12, t: 0, y: 'N(h) = 1 + N(h−1) + N(h−2): 1, 2, 4, 7, 12' },
      { q: 'أي زيارة لشجرة BST تعطي القيم مرتبة؟', o: ['Pre-order', 'In-order', 'Post-order', 'BFS'], a: 1, y: 'اليسار (الأصغر)، ثم العقدة، ثم اليمين (الأكبر).' },
      { q: 'في Red-Black: العقدة الجديدة حمراء، وأبوها أحمر، وعمها أحمر. ماذا نفعل؟', o: ['دوران واحد', 'دورانان', 'إعادة تلوين والصعود إلى الجد'], a: 2, y: 'الأب والعم أسودان، والجد أحمر، ثم نعيد الفحص عند الجد.' },
      { q: 'Red-Black ارتفاعها الأسود 5. ما أقل عدد من العقد الداخلية؟', n: 31, t: 0, y: '2^bh − 1 = 2⁵ − 1 = 31' },
      { q: 'M = 10 وh₂(k) = 7 − (k mod 7). ما مقدار قفزة 4344؟', n: 3, t: 0, y: '4344 mod 7 = 4، إذن 7 − 4 = 3. من الخانة 4 المشغولة إلى 7.' },
      { q: 'α = 0.75 دون تكتلات. كم محاولة متوقعة للإدراج؟', n: 4, t: .01, y: '1 / (1 − 0.75) = 4' }
    ],
    3: [
      { q: 'ما قيمة LPS عند آخر حرف من ABABA؟', n: 3, t: 0, y: 'ABA بداية ونهاية في الوقت نفسه، وطولها 3.' },
      { q: 'T = ANANANASANAN وP = ANANAS. كم مقارنة يوفر KMP مقابل Brute force؟', n: 4, t: 0, y: 'Brute force يقارن 13 مرة وKMP يقارن 9: 13 − 9 = 4.' },
      { q: 'Boyer–Moore: عدم تطابق عند j = 5، وحرف النص غير موجود في النمط. كم خانة نزيح؟', n: 6, t: 0, y: 'max(1, 5 − (−1)) = 6' },
      { q: 'Rabin–Karp: T = 3141592653589793 وP = 26 وq = 11. كم spurious hit؟', n: 3, t: 0, y: '15 و59 و92 كلها باقيها 4 مثل 26.' },
      { q: 'Huffman لرسالة فيها A3 B5 C6 D4 E2. ما حجم الرسالة بالبتات؟', n: 45, t: 0, y: '3×3 + 5×2 + 6×2 + 4×2 + 2×3 = 45' },
      { q: 'كود Prefix-free. هل هو uniquely decodable دائمًا؟', o: ['نعم', 'لا'], a: 0, y: 'لا كود بداية لآخر، فنعرف نهاية كل رمز فور قراءته.' },
      { q: 'LZW على 21 حرف A متتالية. كم كودًا نكتب؟', n: 6, t: 0, y: 'السلاسل تطول كل مرة: 1 + 2 + 3 + 4 + 5 + 6 = 21' }
    ],
    4: [
      { q: 'كم عملية ضرب يحتاج Strassen لمصفوفتين 8×8 إذا قسمنا حتى 1×1؟', n: 343, t: 0, y: '7³ = 343 بدل 8³ = 512' },
      { q: 'كم استدعاء تنفذ fib(5) دون Memoization؟', n: 15, t: 0, y: 'C(n) = 1 + C(n−1) + C(n−2): 1, 1, 3, 5, 9, 15' },
      { q: 'Rod cutting: p = 1, 5, 8, 9 والطول 4. ما أفضل ثمن؟', n: 10, t: 0, y: 'قطعتان 2 + 2: ثمنهما 5 + 5 = 10' },
      { q: '0/1 Knapsack: wt = 1, 3, 4, 5 وval = 1, 4, 5, 7 وW = 7. ما أفضل قيمة؟', n: 9, t: 0, y: 'الغرضان 2 و3: الوزن 3 + 4 = 7 والقيمة 4 + 5 = 9.' },
      { q: 'أي معيار يعطي الأمثل في Fractional Knapsack؟', o: ['الربح الأكبر', 'الوزن الأصغر', 'P/W الأكبر'], a: 2, y: 'الربح لكل كيلوغرام. الربح الأمثل في مثال الدرس 55.33.' },
      { q: 'متى نختار Dynamic programming بدل Divide and Conquer؟', o: ['حين تكون الأجزاء مستقلة', 'حين تتكرر الأجزاء نفسها', 'حين يكون n صغيرًا'], a: 1, y: 'التداخل هو ما يجعل حفظ النتائج مفيدًا.' },
      { q: 'ما القيمة المتوقعة لمجموع 10 أحجار نرد؟', n: 35, t: 0, y: 'التوقع خطي: 10 × 3.5 = 35' },
      { q: '50 زبونًا يستعيدون قبعاتهم عشوائيًا. كم واحدًا نتوقع أن يستعيد قبعته؟', n: 1, t: 0, y: '50 × 1/50 = 1 مهما كان العدد.' }
    ],
    5: [
      { q: '«هل توجد مجموعة أغراض قيمتها 100 على الأقل ووزنها W على الأكثر؟»', o: ['Decision', 'Search', 'Optimization'], a: 0, y: 'الجواب نعم أو لا.' },
      { q: 'صيغة SAT فيها 10 متغيرات. كم توزيعًا ممكنًا؟', n: 1024, t: 0, y: '2¹⁰ = 1024' },
      { q: 'أثبتنا SAT ∝ X. ماذا نستنتج؟', o: ['X في P', 'X هي NP-hard', 'X أسهل من SAT'], a: 1, y: 'لو حُلت X بسرعة لحُلت SAT بسرعة، فهي صعبة على الأقل مثلها.' },
      { q: 'متى تكون مسألة NP-hard أيضًا NP-complete؟', o: ['إذا كانت في NP', 'إذا كانت في P', 'دائمًا'], a: 0, y: 'NP-complete = NP-hard + موجودة في NP.' },
      { q: 'ماذا يعني NP؟', o: ['Not polynomial', 'Nondeterministic polynomial', 'Nearly polynomial'], a: 1, y: 'نتحقق من الحل في زمن كثير حدود. وكل P داخل NP.' },
      { q: 'وُجدت خوارزمية كثيرة حدود لـ SAT. ماذا يحدث؟', o: ['لا شيء', 'P = NP', 'P ≠ NP'], a: 1, y: 'هذه نظرية Cook: SAT في P إذا وفقط إذا P = NP.' }
    ]
  };
  const KEY = 'algo-sim-quiz-v1'; let S = {}; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  const right = c => Q[c].filter((q, i) => S[c + '-' + i] && S[c + '-' + i].ok).length;
  const bidi = s => s.replace(/[A-Za-z0-9αβσμλεŷΣΘΩ√½‖(|−][^\u0600-\u06ff،؟:]*[A-Za-z0-9)%‖²ⁿ³⁵₀₁₂|]/g, m => `<bdi dir="ltr">${m.replace(/</g, '&lt;')}</bdi>`);

  const toc = () => { $('#toc').innerHTML = CH.map(([t, d], i) => `<a href="#ch${i + 1}"><b>${i + 1}</b><strong>${t}</strong><em>${num(`${right(i + 1)}/${Q[i + 1].length}`)}</em><small>${d}</small></a>`).join(''); };
  $('#nav').innerHTML = `<a href="#home">الرئيسية</a>` + CH.map(([t], i) => `<a href="#ch${i + 1}">${i + 1}. ${t}</a>`).join('');

  function quiz(host) {
    const c = +host.dataset.quiz;
    host.innerHTML = `<h2>اختبر نفسك</h2><p class="score" aria-live="polite"></p><ol>${Q[c].map((q, i) => `<li data-i="${i}"><p>${bidi(q.q)}</p><div class="opts">${q.o ? q.o.map((o, k) => `<button type="button" data-k="${k}">${bidi(o)}</button>`).join('') : `<input id="q${c}-${i}" dir="ltr" inputmode="decimal" autocomplete="off" aria-label="جوابك" placeholder="…"><button type="button" class="go">تحقق</button>`}</div><div class="why" aria-live="polite"></div></li>`).join('')}</ol><div class="pager">${c > 1 ? `<a href="#ch${c - 1}">السابق: ${CH[c - 2][0]}</a>` : '<span></span>'}${c < CH.length ? `<a href="#ch${c + 1}">التالي: ${CH[c][0]}</a>` : '<a href="#home">العودة إلى الفهرس</a>'}</div>`;
    const show = (li, i) => { const q = Q[c][i], s = S[c + '-' + i]; if (!s) return; if (q.o) $$('button', li).forEach((b, k) => { b.className = k === s.v ? (s.ok ? 'ok' : 'no') : ''; }); else $('input', li).value = s.v; $('.why', li).innerHTML = (s.ok ? '<b>صحيح.</b> ' : '<b>ليس بعد.</b> ') + (s.ok ? bidi(q.y) : q.o ? 'جرّب اختيارًا آخر.' : 'راجع الصيغة وأعد الحساب، أو <button type="button" data-sol>أرني الحل</button>'); };
    const score = () => { $('.score', host).innerHTML = `أجبت صحيحًا عن ${num(right(c), 0)} من ${num(Q[c].length, 0)}. اكتب الجواب رقمًا فقط.`; };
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
    $$('[data-code]', v).forEach(d => { const c = CODE[d.dataset.code]; d.innerHTML = `<button type="button" class="copy">انسخ الكود</button><pre dir="ltr">${py(c)}</pre>`; const b = $('button', d); b.onclick = () => { const ok = t => { b.textContent = t; setTimeout(() => { b.textContent = 'انسخ الكود'; }, 1800); }; try { navigator.clipboard.writeText(c).then(() => ok('نُسخ'), () => ok('تعذّر النسخ، حدّد النص يدويًا')); } catch (e) { ok('تعذّر النسخ، حدّد النص يدويًا'); } }; });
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
