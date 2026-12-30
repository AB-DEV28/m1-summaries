'use strict';
{
  const CH = [
    ['Subnetting', 'القناع بتًا بتًا، 256 عنوانًا في 3D، ومدرّب للامتحان'],
    ['VLSM', 'لكل شبكة قناع على مقاسها'],
    ['VLANs', 'Broadcast في 3D، trunk، router-on-a-stick'],
    ['جدول التوجيه والمسارات الثابتة', 'أطول قناع يفوز، وطريق العودة المنسي'],
    ['Distance Vector وRIP', 'Bellman-Ford، العدّ إلى ما لا نهاية، Split horizon'],
    ['طبقة النقل: TCP', 'Sockets، أرقام Seq وACK، FDM وTDM في 3D'],
    ['التدفق والازدحام', 'rwnd، ثمن الازدحام، Tahoe وReno'],
    ['مختبر Cisco', 'Labs 2 و3 و4: اكتب الأوامر واختبر ping']
  ];
  /* o: options + a: index of the right one, n: number + t: tolerance, or s: exact text */
  const Q = {
    1: [
      { q: 'ما Net ID للعنوان 192.168.0.109/28؟ (سؤال الشريحة 22)', s: '192.168.0.96', y: 'الخطوة 256 − 240 = 16، وأكبر مضاعف لا يتجاوز 109 هو 96.' },
      { q: 'Lab 02: نريد 12 شبكة من 172.16.0.0/16. اكتب القناع الجديد.', s: '255.255.240.0', y: '2^4 = 16 ≥ 12، إذن /20.' },
      { q: 'Lab 02: استعرنا 5 بتات من /24. كم جهازًا صالحًا في كل شبكة؟', n: 6, t: 0, y: 'تبقى 3 بتات: 2^3 − 2 = 6. وعدد الشبكات 32.' },
      { q: 'لماذا نطرح 2 في الصيغة 2^h − 2؟', o: ['للـ router والـ switch', 'لعنوان الشبكة وعنوان broadcast', 'للاحتياط'], a: 1, y: 'كل بتات الجهاز 0 هو Net ID، وكلها 1 هو broadcast.' },
      { q: 'ما broadcast لشبكة 192.168.10.64/26؟', s: '192.168.10.127', y: '64 + 64 − 1 = 127.' },
      { q: 'هل 192.168.254.61 و192.168.254.66 في الشبكة نفسها مع /28؟', o: ['نعم', 'لا'], a: 1, y: '61 في الشبكة 48، و66 في الشبكة 64. يحتاجان router.' }
    ],
    2: [
      { q: 'شبكة فيها 27 جهازًا. ما القناع الأنسب؟', o: ['/28', '/27', '/26'], a: 1, y: '2^5 − 2 = 30 ≥ 27، إذن 32 − 5 = 27.' },
      { q: 'رابط بين جهازي router. ما القناع الأنسب؟', o: ['/30', '/29', '/28'], a: 0, y: 'عنوانان صالحان يكفيان.' },
      { q: 'من أين نبدأ في VLSM؟', o: ['من أصغر شبكة', 'من أكبر شبكة'], a: 1, y: 'حتى تقع كل شبكة على حدود حجمها، ولا تتداخل.' },
      { q: 'بعد 192.168.10.0/27، أين تبدأ شبكة A التي تحتاج 13 جهازًا؟', s: '192.168.10.32', y: 'الأولى أخذت 32 عنوانًا: من 0 إلى 31. والثانية 192.168.10.32/28.' },
      { q: 'كم عنوانًا يستهلك مثال الدرس كاملًا؟', n: 76, t: 0, y: '32 + 16 + 16 + 4 + 4 + 4 = 76.' },
      { q: 'أول جهاز في الشبكة 192.168.10.224/27؟ (الشريحة 28 أخطأت فيه)', s: '192.168.10.225', y: 'أول جهاز = Net ID + 1. والعنوان 223 تابع للشبكة التي قبلها.' }
    ],
    3: [
      { q: 'Lab 03، تمرين 1: ثلاث VLANs على switch واحد. كم broadcast domain للحواسيب الخمسة؟', n: 3, t: 0, y: 'كل VLAN هي broadcast domain.' },
      { q: 'أي منفذ يحمل عدة VLANs بوسوم 802.1Q؟', o: ['access', 'trunk'], a: 1, y: 'access لحاسوب واحد في VLAN واحدة وبلا وسم.' },
      { q: 'هل يكفي trunk ليصل حاسوب في VLAN 10 إلى حاسوب في VLAN 20؟', o: ['نعم', 'لا، نحتاج router'], a: 1, y: 'VLANs مختلفة تعني شبكات مختلفة.' },
      { q: 'Lab 03، تمرين 3: 10.10.0.0/16 إلى 16 شبكة. ما طول القناع؟', n: 20, t: 0, y: 'نستعير 4 بتات: 16 + 4 = 20.' },
      { q: 'ما آخر عنوان صالح في 10.10.16.0/20؟', s: '10.10.31.254', y: 'الشبكة التالية 10.10.32.0، فالـ broadcast هو 10.10.31.255.' },
      { q: 'عند المرور عبر router، ما الذي يبقى دون تغيير؟', o: ['عناوين MAC', 'عناوين IP', 'TTL'], a: 1, y: 'MAC تتغير في كل قفزة، وTTL ينقص 1.' }
    ],
    4: [
      { q: 'مساران يطابقان الوجهة: /16 و/20. أيهما يُختار؟', o: ['/16', '/20', 'صاحب أقل metric'], a: 1, y: 'Longest prefix match: الأدق يفوز.' },
      { q: 'ماذا يعني المسار 0.0.0.0/0؟', o: ['شبكة محلية', 'default route', 'مسار خاطئ'], a: 1, y: 'يطابق كل شيء، فيُستعمل حين لا يطابق غيره.' },
      { q: 'PC1 يرسل إلى PC2، والطلب يصل لكن لا جواب. ما أول شيء تفحصه؟', o: ['مسار العودة', 'لون السلك', 'اسم الجهاز'], a: 0, y: 'كل طريق يحتاج طريق عودة.' },
      { q: 'Lab 04 (1): كم سطرًا يعرض tracert من PC1 إلى PC2؟', n: 4, t: 0, y: 'R1 ثم R2 ثم R3 ثم PC2 نفسه.' },
      { q: 'ما الأمر الذي يحدد exit-interface؟', o: ['ip route 192.168.10.0 255.255.255.0 s0/0/0', 'ip route 192.168.10.0 255.255.255.0 10.0.12.1'], a: 0, y: 'الأول اسم واجهة، والثاني عنوان next-hop.' },
      { q: 'أي جهة من الرابط التسلسلي تحتاج clock rate؟', o: ['DTE', 'DCE'], a: 1, y: 'DCE هي التي تعطي التوقيت.' }
    ],
    5: [
      { q: 'مثال الدرس: d(u,z) = min{2+5, 1+3, 5+3}. كم؟', n: 4, t: 0, y: 'الطريق عبر x.' },
      { q: 'في مثال A, B, C, D: ما كلفة A إلى D عند T = 1؟', n: 28, t: 0, y: '23 + 5 عبر C. وفي T = 2 تصير 10 عبر B.' },
      { q: 'ما أكبر عدد قفزات صالح في RIP؟', n: 15, t: 0, y: '16 تعني غير قابل للوصول.' },
      { q: 'كل كم ثانية يرسل RIP جدوله؟', n: 30, t: 0, y: 'عبر UDP، المنفذ 520.' },
      { q: 'ماذا يفعل split horizon؟', o: ['يعلن الطريق بكلفة 16 للجار الذي جاء منه', 'لا يعلن الطريق للجار الذي جاء منه', 'يقسم الشبكة'], a: 1, y: 'الاختيار الأول هو poison reverse.' },
      { q: 'Lab 04: R3 تعلّم 192.168.12.0 بـ 1 من R2. كم قفزة إلى 192.168.10.0؟', n: 2, t: 0, y: '1 + 1 = 2، والورقة كتبت 1 خطأ. والدليل [120/2] فيها نفسها.' },
      { q: 'BGP بروتوكول من نوع:', o: ['Distance vector داخل AS', 'Link state', 'Path vector بين الأنظمة'], a: 2, y: 'RIP وOSPF داخل AS، وBGP بينها.' }
    ],
    6: [
      { q: 'بمَ يُعرَّف TCP socket للاتصال؟', o: ['منفذ الوجهة فقط', 'IP ومنفذ الوجهة', 'أربع قيم: IP ومنفذ المصدر والوجهة'], a: 2, y: '4-tuple.' },
      { q: 'segment فيه Seq = 92 و8 بايتات. ما ACK المنتظر؟', n: 100, t: 0, y: '92 + 8 = 100: البايت التالي المنتظر.' },
      { q: 'ملف 500,000 بايت وMSS = 1,000، وأول بايت 0. ما Seq للـ segment الثالث؟', n: 2000, t: 0, y: '(3 − 1) × 1000.' },
      { q: 'ملف 500,000 بايت وMSS = 1,000. كم segment؟', n: 500, t: 0, y: '500,000 / 1,000.' },
      { q: 'B استقبل segment مكررًا. ماذا يفعل؟', o: ['يخزنه مرتين', 'يرميه ويعيد إرسال ACK', 'يقطع الاتصال'], a: 1, y: 'يعرف التكرار من رقم Seq.' },
      { q: 'أي تقنية تضيّع خانات زمنية حين يسكت المصدر؟', o: ['Synchronous TDM', 'Asynchronous TDM', 'FDM'], a: 0, y: 'الخانة محجوزة لصاحبها دائمًا.' }
    ],
    7: [
      { q: 'RcvBuffer = 64، وLastByteRcvd = 50، وLastByteRead = 20. كم rwnd؟', n: 34, t: 0, y: '64 − (50 − 20) = 34.' },
      { q: 'MSS = 500 بايت وRTT = 200 ms وcwnd = 1. كم kbps؟', n: 20, t: .5, y: '4000 بت / 0.2 s = 20 kbps.' },
      { q: 'cwnd = 12 ثم 3 duplicate ACKs. كم يصير ssthresh؟', n: 6, t: 0, y: 'نصف 12.' },
      { q: 'بعد timeout، كم يصير cwnd (بـ MSS)؟', n: 1, t: 0, y: 'في Tahoe وReno معًا.' },
      { q: 'cwnd أصغر من ssthresh. ما الوضع؟ (سؤال الشريحة 85)', o: ['Slow start', 'Congestion avoidance', 'Fast recovery'], a: 0, y: 'النافذة تتضاعف كل RTT.' },
      { q: 'السيناريو 2b عند 0.5R: كم يصل من البيانات الأصلية؟', o: ['R/2', 'R/3', 'R/4'], a: 1, y: 'والباقي 0.166R إعادة إرسال. أما R/4 ففي 2c.' },
      { q: 'من يحمي مخزن المستقبل من الفيضان؟', o: ['Flow control', 'Congestion control'], a: 0, y: 'الأول يحمي المستقبل، والثاني يحمي الشبكة.' }
    ],
    8: [
      { q: 'أنت أمام R1> وتريد وضع الإعداد. ما الأمران؟', o: ['enable ثم configure terminal', 'configure terminal ثم enable', 'login ثم setup'], a: 0, y: 'من > إلى # ثم إلى (config)#.' },
      { q: 'واجهة router عليها IP لكن حالتها administratively down. ما الناقص؟', o: ['clock rate', 'no shutdown', 'ip routing'], a: 1, y: 'واجهات router مطفأة في البداية.' },
      { q: 'ما الأمر الذي يجب أن يسبق ip address على subinterface؟', o: ['encapsulation dot1Q', 'switchport mode trunk', 'no shutdown'], a: 0, y: 'وإلا يرفض IOS العنوان.' },
      { q: 'أي أمر يعرض VLANs ومنافذها؟', o: ['show ip route', 'show vlan brief', 'show version'], a: 1, y: 'منافذ trunk لا تظهر فيه، بل في show interfaces trunk.' },
      { q: 'في show ip route، ما معنى [120/2]؟', o: ['120 قفزة وكلفة 2', 'المسافة الإدارية 120 وعدد القفزات 2', 'المنفذ 120'], a: 1, y: '120 لـ RIP، و1 للمسار الثابت، و0 للمتصل.' },
      { q: 'لماذا يفشل ping بين HR-PC وSales-PC في Lab 02 (2)؟', o: ['لأن الـ switch معطل', 'لأنهما في شبكتين مختلفتين ولا يوجد router', 'لأن القناع خاطئ'], a: 1, y: 'الحاسوب يبحث عن بوابة، ولا يسأل بـ ARP عن عنوان خارج شبكته.' }
    ]
  };
  const KEY = 'reseaux-sim-quiz-v1'; let S = {}; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { }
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
    const show = (li, i) => { const q = Q[c][i], s = S[c + '-' + i]; if (!s) return; if (q.o) $$('button', li).forEach((b, k) => { b.className = k === s.v ? (s.ok ? 'ok' : 'no') : ''; }); else $('input', li).value = s.v; $('.why', li).innerHTML = (s.ok ? '<b>صحيح.</b> ' : '<b>ليس بعد.</b> ') + (s.ok ? bidi(q.y) : q.o ? 'جرّب اختيارًا آخر.' : 'أعد الحساب، أو <button type="button" data-sol>أرني الحل</button>'); };
    const score = () => { $('.score', host).innerHTML = `أجبت صحيحًا عن ${num(right(c), 0)} من ${num(Q[c].length, 0)}. اكتب العدد أو العنوان فقط، مثل <bdi dir="ltr">14</bdi> أو <bdi dir="ltr">192.168.0.96</bdi>.`; };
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
