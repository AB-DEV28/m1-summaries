'use strict';
{
  const CH = [
    ['ما معنى «تقنية ناشئة»؟', 'دورة الحياة، منحنى الضجيج، سلم TRL في 3D'],
    ['الذكاء الاصطناعي', 'فخ الدقة، overfitting، CNN، FedAvg، نماذج خفيفة'],
    ['IoT وIoMT', 'أربع طبقات في 3D، وسيط MQTT، QoS تحت الضياع'],
    ['Blockchain', 'تعدين SHA-256 حقيقي، Merkle في 3D، PoW وPoS وBFT'],
    ['الواقع الممتد', 'غرفة بين الواقع والافتراض، وميزانية 20 ms'],
    ['Cloud وEdge وFog', 'وزّع المهام ثم اقطع الإنترنت'],
    ['5G و6G', 'حزمة هوائيات في 3D، slicing، والمدى حسب التردد'],
    ['الكمّي والروبوت والتوأم', 'كرة Bloch، Bell، BB84، روبوت مستودع، PID'],
    ['الأمن والمسؤولية', 'STRIDE، مصفوفة مخاطر، خصوصية تفاضلية، قرار الاعتماد']
  ];
  const SHORT = ['مدخل', 'AI', 'IoT', 'Blockchain', 'XR', 'Cloud/Edge', '5G/6G', 'Quantum/Robots', 'الأمن'];
  const MORE = [['exam', 'مقالية'], ['train', 'المدرّب']];
  /* o/a: options and right index; n/t: number and tolerance; y: explanation */
  const Q = {
    1: [
      { q: 'ما الذي يجعل innovation مختلفة عن مجرد فكرة؟', o: ['أنها جديدة تمامًا', 'أنها تخلق قيمة عندما تُستعمل', 'أنها محمية ببراءة'], a: 1, y: 'التعريف في الدرس: creates value once it is put into use.' },
      { q: 'مشروع جرّبه مرضى متطوعون في غرفة تحاكي البيت. أي مجموعة TRL؟', o: ['1–3', '4–6', '7–9'], a: 1, y: 'بيئة ملائمة وليست تشغيلًا حقيقيًا: 5 أو 6.' },
      { q: 'أي مرحلة تأتي بعد Peak of Inflated Expectations؟', o: ['Slope of Enlightenment', 'Trough of Disillusionment', 'Plateau of Productivity'], a: 1, y: 'ينهار الضجيج أولًا، ثم يبدأ الفهم.' },
      { q: 'أي واحدة domain-specific؟', o: ['Artificial intelligence', 'Internet of Things', 'Telemedicine', 'Blockchain'], a: 2, y: 'مصممة لقطاع واحد هو الصحة.' },
      { q: 'خمس تقنيات متصلة كلها ببعضها. كم رابطًا على الأكثر؟', n: 10, t: 0, y: '5 × 4 / 2. كل رابط نقطة ثقة يجب حمايتها.' },
      { q: 'البريد الإلكتروني قديم. هل هو obsolete؟', o: ['نعم', 'لا، بل established'], a: 1, y: 'المتقادم هو ما عوّضه حل أفضل.' }
    ],
    2: [
      { q: 'TP = 40 وFP = 10 وFN = 40. ما recall بالمئة؟', n: 50, t: .1, y: '40 / (40 + 40).' },
      { q: 'خطأ التدريب 2% وخطأ التحقق 25%. ما المشكلة؟', o: ['Underfitting', 'Overfitting', 'لا مشكلة'], a: 1, y: 'النموذج حفظ التدريب. جرّب بيانات أكثر أو regularization أو نموذجًا أبسط.' },
      { q: 'GPT يتدرب على التنبؤ بالـ token التالي. أي نوع من التعلم؟', o: ['Supervised', 'Self-supervised', 'Reinforcement'], a: 1, y: 'البيانات تصنع وسومها بنفسها.' },
      { q: 'ماذا يرسل العميل في federated learning؟', o: ['البيانات الخام', 'تحديثات النموذج', 'activations لكل batch'], a: 1, y: 'الاختيار الثالث يصف split learning.' },
      { q: 'نموذج بـ 7 مليارات معامل على INT4. كم GB للأوزان؟', n: 3.5, t: .02, y: '7×10⁹ × 0.5 بايت.' },
      { q: 'ما الذي تفعله RAG بالهلوسات؟', o: ['تلغيها', 'تقللها ولا تلغيها', 'لا علاقة'], a: 1, y: 'الجواب يستند إلى وثائق مسترجعة، لكن النموذج قد يخطئ في قراءتها.' },
      { q: 'أي مجموعة نستعملها مرة واحدة في النهاية؟', o: ['Training', 'Validation', 'Test'], a: 2, y: 'وإلا صار تقديرها متفائلًا.' }
    ],
    3: [
      { q: 'إشعار على شاشة الهاتف هو', o: ['actuator', 'تنبيه برمجي', 'sensor'], a: 1, y: 'المشغّل المادي هو محرك الاهتزاز أو مكبّر الصوت.' },
      { q: 'أي اشتراك يستقبل نبض كل أسرّة الجناح 1 فقط؟', o: ['ward1/#', 'ward1/+/heartrate', '+/bed3/heartrate'], a: 1, y: 'الأول يستقبل كل القياسات، والثالث يستقبل السرير 3 في كل الأجنحة.' },
      { q: 'رسالة قد تصل مرتين ولا تضيع. أي QoS؟', n: 1, t: 0, y: 'at least once: التكرار يأتي من ضياع التأكيد.' },
      { q: 'أي زوج صحيح؟', o: ['MQTT فوق UDP، وCoAP فوق TCP', 'MQTT فوق TCP، وCoAP فوق UDP'], a: 1, y: 'كما في جدول الشريحة.' },
      { q: 'نظامان يتبادلان ملفًا بالصيغة نفسها، لكن أحدهما يفهم السكر بـ mg/dL والآخر بـ mmol/L. ماذا ينقص؟', o: ['Technical interoperability', 'Syntactic interoperability', 'Semantic interoperability'], a: 2, y: 'الصيغة نفسها والمعنى مختلف: خطأ خطير.' },
      { q: 'بطاقة RFID دون بطارية تأخذ طاقتها من', o: ['القارئ', 'الشمس', 'شبكة Wi-Fi'], a: 0, y: 'لذلك مداها قصير.' }
    ],
    4: [
      { q: 'شبكة PBFT فيها 10 عقد. كم عقدة بيزنطية تتحمل؟', n: 3, t: 0, y: '⌊(10 − 1) / 3⌋.' },
      { q: 'مهاجم يملك 60% من hash power. ما الذي لا يستطيع فعله؟', o: ['إعادة ترتيب الكتل الأخيرة', 'حجب معاملات', 'تزوير توقيع شخص آخر'], a: 2, y: 'التوقيع يحتاج المفتاح الخاص.' },
      { q: 'Merkle tree فيها 1024 معاملة. كم تجزئة في الإثبات؟', n: 10, t: 0, y: 'log₂ 1024.' },
      { q: 'حساس حرارة معطل يكتب 4 درجات دائمًا على السلسلة. السلسلة', o: ['تصحح القيمة', 'ترفضها', 'تحفظها كما هي'], a: 2, y: 'Oracle problem: لا تضمن صدق المدخلات.' },
      { q: 'في Fabric، من يحدد ترتيب المعاملات؟', o: ['Endorsing peers', 'Ordering service', 'Certificate Authority'], a: 1, y: 'endorsement ليس ordering.' },
      { q: 'مؤسسة واحدة موثوقة تدير السجل. الأنسب', o: ['Public blockchain', 'Consortium blockchain', 'قاعدة بيانات عادية'], a: 2, y: 'اختر أبسط معمارية تحقق متطلبات الثقة.' },
      { q: 'ما الذي يعالجه slashing؟', o: ['Nothing-at-stake', 'استهلاك الطاقة', 'حجم الكتلة'], a: 0, y: 'الغش يكلف جزءًا من الرهن.' }
    ],
    5: [
      { q: 'المراحل 3 و4 و2 و6 و5 ms. ما motion-to-photon بالـ ms؟', n: 20, t: 0, y: 'المجموع.' },
      { q: 'رأس يدور 200 درجة في الثانية وتأخير 25 ms. كم درجة ينزاح المشهد؟', n: 5, t: .01, y: '200 × 0.025.' },
      { q: 'في تعريف Milgram وKishino الأصلي، AR هي', o: ['خارج MR', 'جزء من MR', 'نفس VR'], a: 1, y: 'MR كل ما بين الطرفين.' },
      { q: 'كاميرات التتبع على النظارة نفسها', o: ['Inside-out', 'Outside-in'], a: 0, y: 'وهو السائد في النظارات غير الموصولة.' },
      { q: 'السبب الأول لـ cybersickness', o: ['وزن النظارة', 'تعارض العين والأذن الداخلية', 'الألوان'], a: 1, y: 'حركة تراها العين ولا يحسها الجسم، أو العكس.' },
      { q: 'المتدرب يجب أن يرى الآلة الحقيقية ومعها تعليمات', o: ['VR', 'AR', 'لا شيء'], a: 1, y: 'أبسط وسيلة تحقق المطلوب.' }
    ],
    6: [
      { q: 'تكتب الكود وتدير البيانات، والمزوّد يدير runtime ونظام التشغيل', o: ['IaaS', 'PaaS', 'SaaS'], a: 1, y: 'منصة جاهزة.' },
      { q: 'كم خاصية أساسية للسحابة عند NIST؟', n: 5, t: 0, y: 'ومعها 3 نماذج خدمة و4 نماذج نشر.' },
      { q: 'ما الذي تتشاركه containers على المضيف نفسه؟', o: ['نواة النظام', 'لا شيء', 'التطبيق'], a: 0, y: 'لذلك هي أخف، وعزلها أضعف من VM.' },
      { q: '100 حساس × 100 Hz × 10 بايت. كم Mb/s؟', n: .8, t: .001, y: '100 × 100 × 10 × 8 = 800,000 b/s.' },
      { q: 'إيقاف آلة خطرة: أين القرار الأول؟', o: ['Cloud', 'Fog', 'Edge'], a: 2, y: 'زمن أدنى ويعمل دون شبكة.' },
      { q: 'رقم 60–70% أقل من حركة الشبكة هو', o: ['ضمان لكل تطبيق', 'نتيجة دراسات صحية مختارة'], a: 1, y: 'اقرأ الهامش دائمًا.' }
    ],
    7: [
      { q: 'خادم على بعد 600 km. كم ms ذهابًا وإيابًا في الألياف وحدها؟ (200 km/ms)', n: 6, t: .01, y: '2 × 600 / 200.' },
      { q: 'مضاعفة التردد في الفضاء الحر تزيد الفقد بـ (dB، رقم صحيح)', n: 6, t: .05, y: '20 log₁₀ 2 = 6.02.' },
      { q: 'آلاف العدادات برسالة كل ساعة', o: ['eMBB', 'URLLC', 'mMTC'], a: 2, y: 'كثافة أجهزة.' },
      { q: 'Slice محجوز لها 20 وحدة وحِملها 25. ماذا يحدث؟', o: ['الأداء مضمون لأنها slice', 'تزدحم'], a: 1, y: 'الضمان من الموارد، لا من الاسم.' },
      { q: 'أي سيناريو جديد في IMT-2030؟', o: ['ISAC', 'eMBB', 'mMTC'], a: 0, y: 'اتصال وتحسس معًا.' },
      { q: 'مصفوفة 8×8 هوائي. ما ربحها بالـ dB؟ (رقم واحد بعد الفاصلة)', n: 18.1, t: .05, y: '10 log₁₀ 64.' }
    ],
    8: [
      { q: 'α = 0.6 (حقيقي). ما احتمال قياس 1 بالمئة؟', n: 64, t: .01, y: '1 − 0.36.' },
      { q: 'قست كيوبتًا فخرج 1، ثم قسته فورًا مرة ثانية في القاعدة نفسها', o: ['عشوائي من جديد', '1 مؤكدة'], a: 1, y: 'القياس غيّر الحالة إلى 1.' },
      { q: 'تسريع Grover', o: ['أسي', 'تربيعي', 'خطي'], a: 1, y: 'حوالي √N استعلامًا.' },
      { q: 'Eve تعترض كل فوتونات BB84. كم QBER المتوقع بالمئة؟', n: 25, t: .1, y: 'قاعدة خاطئة في النصف، ثم خطأ في نصف ذلك.' },
      { q: 'بيانات تصعد آليًا من الآلة إلى البرنامج ولا يعود شيء', o: ['Digital model', 'Digital shadow', 'Digital twin'], a: 1, y: 'اتجاه واحد.' },
      { q: 'متحكم P فقط مع حِمل ثابت', o: ['يصل تمامًا إلى الهدف', 'يبقى خطأ دائم'], a: 1, y: 'الحد I يمحوه.' },
      { q: 'خوارزميات كلاسيكية تقاوم الحاسوب الكمّي', o: ['QKD', 'PQC'], a: 1, y: 'مثل ML-KEM.' }
    ],
    9: [
      { q: 'فتح ملف لا يحق لك رؤيته يكسر', o: ['Confidentiality', 'Integrity', 'Availability'], a: 0, y: 'السرية: المأذون لهم فقط.' },
      { q: 'سجّلت الدخول بنجاح، ثم مُنعت من صفحة الإدارة. من منعك؟', o: ['Authentication', 'Authorization', 'Accountability'], a: 1, y: 'الهوية معروفة، والصلاحية غير موجودة.' },
      { q: 'السرية 20 سنة، والترحيل 5، والحاسوب الكمّي بعد 15 (افتراض). كم سنة مكشوفة؟', n: 10, t: 0, y: '20 + 5 − 15.' },
      { q: 'Likelihood = 3 وImpact = 5. ما الدرجة؟', n: 15, t: 0, y: 'الجداء.' },
      { q: 'ε أصغر في الخصوصية التفاضلية يعني', o: ['ضجيج أكثر وخصوصية أقوى', 'ضجيج أقل وخصوصية أقوى'], a: 0, y: 'مقياس الضجيج 1/ε.' },
      { q: 'تقنية TRL 9 لكنها تميّز ضد فئة من الناس. القرار؟', o: ['Adopt لأنها ناضجة', 'لا تُعتمد قبل حل المشكلة'], a: 1, y: 'النضج لا يعوّض المسؤولية.' }
    ]
  };
  const KEY = 'te-sim-quiz-v1'; let S = {}; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { }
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

  /* fill data-l on stacked tables for phones */
  $$('.stack').forEach(t => { const h = $$('thead th', t).map(x => x.textContent); $$('tbody tr', t).forEach(r => [...r.cells].forEach((c, i) => { c.dataset.l = h[i] || ''; })); });

  const ready = new Set();
  function open(id) {
    const v = document.getElementById(id); if (ready.has(id)) return; ready.add(id);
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
