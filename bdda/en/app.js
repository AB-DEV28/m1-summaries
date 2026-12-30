'use strict';
{
  const CH = [
    ['Database fundamentals', 'Constraints, relational algebra, TD1, ACID'],
    ['Advanced SQL', 'Execution order, JOIN, RANK, and an SQL lab for TP1 and TP2'],
    ['Functions, procedures and Triggers', 'PL/pgSQL line by line, TP3 solved, the full project'],
    ['NoSQL and CAP', 'Network failure, the four families, Graph in 3D'],
    ['MongoDB and documents', 'Pipeline, the full TP4 lab, TD4 and TD5'],
    ['Distributed databases', 'Shards and the hash ring in 3D, Quorum, 2PC'],
    ['Databases in the cloud', 'IaaS, PaaS and SaaS in 3D, recovery, security']
  ];
  /* o: options + a: index of the right one, or n: number + t: tolerance */
  const Q = {
    1: [
      { q: 'Student has 10 rows and Enrollment has 20. How many rows are in Student × Enrollment?', n: 200, t: 0, y: 'Cartesian product: 10 × 20 = 200.' },
      { q: 'We add an enrollment with a student number that does not exist. Which rule is broken?', o: ['Entity integrity', 'Referential integrity', 'Domain constraint'], a: 1, y: 'A foreign key must be NULL or match an existing key.' },
      { q: 'Which relational algebra operation corresponds to `WHERE`?', o: ['σ', 'π', '⋈'], a: 0, y: 'σ selects rows, and π selects columns.' },
      { q: 'The server crashed between the debit and the credit, then both balances came back as they were. Which property did this?', o: ['Isolation', 'Durability', 'Atomicity'], a: 2, y: 'All operations or none: an incomplete transaction is cancelled.' },
      { q: 'Detecting groups of accounts that share devices and IP addresses. Which model?', o: ['Relational', 'Graph', 'Key-value'], a: 1, y: 'The question is about paths and neighbours, that is, traversal.' },
      { q: 'We added an index and did not change the application. What is this property called?', o: ['Physical independence', 'Logical independence'], a: 0, y: 'The internal level changed without changing the conceptual level.' }
    ],
    2: [
      { q: 'What is executed first?', o: ['SELECT', 'HAVING', 'WHERE'], a: 2, y: 'The order: FROM, then WHERE, then GROUP BY, then HAVING, then SELECT, then ORDER BY.' },
      { q: 'The C02 grades are 15, 13 and 9. What is AVG after `WHERE Grade >= 10`?', n: 14, t: .01, y: 'The 9 is removed before the calculation: 28 / 2 = 14.' },
      { q: 'The grades are 18, 18 and 15. What is the RANK of grade 15?', n: 3, t: 0, y: 'RANK leaves a gap after a tie. DENSE_RANK would give 2.' },
      { q: 'A department with no students after a LEFT JOIN. What does `COUNT(*)` return?', n: 1, t: 0, y: 'There is one row containing NULL. Use `COUNT(s.StudentID)` to get 0.' },
      { q: 'Who is enrolled in both DB01 and AI01: what is the correct condition after IN and GROUP BY?', o: ["WHERE CourseID = 'DB01' AND CourseID = 'AI01'", 'HAVING COUNT(DISTINCT CourseID) = 2', 'HAVING COUNT(*) = 2'], a: 1, y: 'Student 101 enrolled in DB01 twice, so `COUNT(*)` misleads you.' },
      { q: 'In the TD2 tables, how many students are not enrolled in any course?', n: 3, t: 0, y: 'Students 104, 107 and 109.' },
      { q: 'How do you search for a grade that has not been recorded?', o: ['Grade = NULL', 'Grade IS NULL'], a: 1, y: 'Comparing with NULL gives UNKNOWN, and WHERE only accepts TRUE.' }
    ],
    3: [
      { q: 'How do we call a procedure?', o: ['SELECT p(1);', 'CALL p(1);', 'EXECUTE FUNCTION p(1);'], a: 1, y: 'SELECT for functions, and CALL for procedures.' },
      { q: 'credits_earned for student 3: they have C01 (14, 5 credits) and C03 (18, 5 credits). How many?', n: 10, t: 0, y: '5 + 5 = 10.' },
      { q: 'student_average for a student who does not exist?', o: ['Error', '0', 'NULL'], a: 2, y: 'AVG over nothing returns NULL, and the query carries on.' },
      { q: 'UPDATE found no row. What does PostgreSQL do?', o: ['Raises an error', 'Nothing, and FOUND becomes false'], a: 1, y: 'That is why we write IF NOT FOUND and then RAISE EXCEPTION.' },
      { q: 'We want to reject an invalid grade before it is written. Which trigger?', o: ['BEFORE', 'AFTER'], a: 0, y: 'BEFORE sees NEW before the write. The simplest option here is CHECK.' },
      { q: 'A single UPDATE touches 3 rows with FOR EACH ROW. How many times does the trigger run?', n: 3, t: 0, y: 'Once per row.' },
      { q: 'What prevents the same copy from being loaned twice at the same moment?', o: ['IF is_available(...)', 'UNIQUE INDEX ... WHERE returned_on IS NULL'], a: 1, y: 'Two transactions can both pass the check, but not the constraint.' }
    ],
    4: [
      { q: 'What does NoSQL mean?', o: ['No SQL', 'Not Only SQL'], a: 1, y: 'It complements the relational model and does not replace it.' },
      { q: 'During a network failure, what is the real choice in CAP?', o: ['Between C and A', 'Between C and P', 'Between A and P'], a: 0, y: 'Partitions are bound to happen, so P is imposed.' },
      { q: 'A bank account balance during a partition:', o: ['CP', 'AP'], a: 0, y: 'A short error is better than a wrong balance.' },
      { q: 'Why can’t Redis find “all users in Sétif”?', o: ['Because it is slow', 'Because the value is opaque and you can only search by key'], a: 1, y: 'The database does not read what is inside the value.' },
      { q: '10,000 stations send a reading every minute. Which family?', o: ['Column-family', 'Graph', 'Document'], a: 0, y: 'Huge write volumes and time series, and the queries are known in advance.' },
      { q: '“Friends of friends of friends”: how many self-joins in SQL after the first table?', n: 2, t: 0, y: '3 hops need the table 3 times, that is, 2 JOINs.' }
    ],
    5: [
      { q: 'Sara has two elements in enrollments. How many documents does she give after `$unwind`?', n: 2, t: 0, y: 'One document per element. A student with an empty array disappears.' },
      { q: 'Two conditions on the same array element. What do we use?', o: ['Two separate conditions', '$elemMatch', '$all'], a: 1, y: 'Otherwise each condition may be met by a different element, as with Karim.' },
      { q: 'What is the equivalent of HAVING?', o: ['$match before $group', '$match after $group', '$project'], a: 1, y: 'The order of the stages is the order of execution.' },
      { q: 'An article may reach 10,000 comments. Where do the comments go?', o: ['All inside the article', 'The last 20 in the article, and all of them in a separate collection', 'In the author’s document'], a: 1, y: 'subset pattern: fast reads and a small document.' },
      { q: 'A sensor sends a reading every minute, and each reading is 50 bytes. How many KB per day?', n: 72, t: 1, y: '1440 × 50 = 72,000 bytes.' },
      { q: 'In the shop (TP5 data), how much did customer 2 spend?', n: 148800, t: 0, y: '132,000 + 13,000 + 3,800 = 148,800.' },
      { q: 'What does MongoDB guarantee to be atomic without a transaction?', o: ['Updating one document', 'Updating two documents', 'A whole updateMany'], a: 0, y: 'That is why we put data that changes together in one document.' }
    ],
    6: [
      { q: 'N = 3 and W = 2. What is the smallest R that guarantees reading the latest value?', n: 2, t: 0, y: 'R + W > N, that is, R > 1.' },
      { q: 'N = 5, W = 3 and R = 3. How many failed replicas can we tolerate?', n: 2, t: 0, y: '5 − 3 = 2.' },
      { q: 'N = 3, W = 1 and R = 1, and the write reached one replica. What is the probability of reading an old value?', n: 2 / 3, t: .01, y: 'Two stale replicas out of three.' },
      { q: 'ENROLLMENT has no Department column, and we want it on its student’s site. Which fragmentation?', o: ['Derived horizontal', 'Vertical', 'Hash'], a: 0, y: 'semi-join: ENROLLMENT ⋉ STUDENT_CS.' },
      { q: 'Why is AcademicYear a bad sharding key?', o: ['It has many values', 'All of the year’s writes go to one shard'], a: 1, y: 'A hot spot, and also too few values.' },
      { q: 'The 2PC coordinator died after everyone voted YES. What do the participants do?', o: ['COMMIT', 'ROLLBACK', 'They wait while holding their locks'], a: 2, y: 'They are in doubt: they have promised and do not know the decision.' },
      { q: 'The primary died after a confirmed COMMIT, and the write was lost. What kind of replication is it?', o: ['Synchronous', 'Asynchronous'], a: 1, y: 'The confirmation came before the change reached the replica.' }
    ],
    7: [
      { q: 'Who installs PostgreSQL updates in Amazon RDS?', o: ['The customer', 'The provider'], a: 1, y: 'RDS is PaaS: the provider manages the DBMS and the operating system.' },
      { q: 'Who decides who can read the grades in PaaS?', o: ['The customer', 'The provider'], a: 0, y: 'Data and access rights are your responsibility in every model.' },
      { q: 'You need an extension that no provider offers. What do you choose?', o: ['IaaS', 'PaaS', 'SaaS'], a: 0, y: 'You need full control over the installation.' },
      { q: 'A student saw their old grade a few seconds after the correction. Where did they read from?', o: ['Primary', 'Read replica', 'Standby'], a: 1, y: 'An asynchronous replica. The standby does not serve reads.' },
      { q: 'An accidental DELETE at 10:42. Up to what time do you recover?', o: ['02:00', '10:41', '10:43'], a: 1, y: 'The snapshot, then the log up to just before the mistake.' },
      { q: 'teacher_app changes the grade through update_grade without GRANT UPDATE. Why?', o: ['SECURITY DEFINER', 'RLS', 'TLS'], a: 0, y: 'The procedure runs with its owner’s rights, with all its checks.' }
    ]
  };
  const KEY = 'bdda-sim-quiz-v1'; let S = {}; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  /* accepts 0.75, 0,75 and 3/4 */
  const value = v => { const [a, b] = String(v).replace(/,/g, '.').replace('%', '').replace('−', '-').split('/').map(parseFloat); return b === undefined ? a : a / b; };
  const right = c => Q[c].filter((q, i) => S[c + '-' + i] && S[c + '-' + i].ok).length;
  const bidi = s => s.replace(/`([^`]+)`/g, (m, c) => `<code>${esc(c)}</code>`).split(/(<code>.*?<\/code>)/).map((p, i) => i % 2 ? p : p.replace(/(?!)/g, m => `<bdi dir="ltr">${m}</bdi>`)).join('');

  const toc = () => { $('#toc').innerHTML = CH.map(([t, d], i) => `<a href="#ch${i + 1}"><b>${i + 1}</b><strong>${t}</strong><em>${num(`${right(i + 1)}/${Q[i + 1].length}`)}</em><small>${d}</small></a>`).join(''); };
  $('#nav').innerHTML = `<a href="#home">Home</a>` + CH.map(([t], i) => `<a href="#ch${i + 1}">${i + 1}. ${t}</a>`).join('');

  function quiz(host) {
    const c = +host.dataset.quiz;
    host.innerHTML = `<h2>Test yourself</h2><p class="score" aria-live="polite"></p><ol>${Q[c].map((q, i) => `<li data-i="${i}"><p>${bidi(q.q)}</p><div class="opts">${q.o ? q.o.map((o, k) => `<button type="button" data-k="${k}">${/`|<\/?(?:b|i|bdi|code|br|em|strong)\b/.test(o) ? bidi(o) : ltr(esc(o))}</button>`).join('') : `<input id="q${c}-${i}" dir="ltr" inputmode="decimal" autocomplete="off" aria-label="Your answer" placeholder="…"><button type="button" class="go">Check</button>`}</div><div class="why" aria-live="polite"></div></li>`).join('')}</ol><div class="pager">${c > 1 ? `<a href="#ch${c - 1}">Previous: ${CH[c - 2][0]}</a>` : '<span></span>'}${c < CH.length ? `<a href="#ch${c + 1}">Next: ${CH[c][0]}</a>` : '<a href="#home">Back to the contents</a>'}</div>`;
    const show = (li, i) => { const q = Q[c][i], s = S[c + '-' + i]; if (!s) return; if (q.o) $$('button', li).forEach((b, k) => { b.className = k === s.v ? (s.ok ? 'ok' : 'no') : ''; }); else $('input', li).value = s.v; $('.why', li).innerHTML = (s.ok ? '<b>Correct.</b> ' : '<b>Not yet.</b> ') + (s.ok ? bidi(q.y) : q.o ? 'Try another choice.' : 'Check the formula and calculate again, or <button type="button" data-sol>Show solution</button>'); };
    const score = () => { $('.score', host).innerHTML = `You answered ${num(right(c), 0)} of ${num(Q[c].length, 0)} correctly. Calculation questions accept a number or a fraction.`; };
    const answer = (li, v) => { const i = +li.dataset.i, q = Q[c][i]; S[c + '-' + i] = q.o ? { v, ok: v === q.a } : { v, ok: Math.abs(value(v) - q.n) <= q.t + 1e-9 }; save(); show(li, i); score(); toc(); };
    host.onclick = e => { const b = e.target.closest('button'); if (!b) return; const li = b.closest('li'); if ('sol' in b.dataset) $('.why', li).innerHTML = bidi(Q[c][li.dataset.i].y); else if (b.dataset.k) answer(li, +b.dataset.k); else if ($('input', li).value.trim()) answer(li, $('input', li).value.trim()); };
    host.onkeydown = e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.value.trim()) answer(e.target.closest('li'), e.target.value.trim()); };
    $$('li', host).forEach((li, i) => show(li, i)); score();
  }

  /* program listings with a copy button */
  $$('[data-code]').forEach(e => { const lab = e.dataset.only || 'Copy code'; e.innerHTML = `${e.dataset.only ? '' : `<pre>${esc(CODE[e.dataset.code])}</pre>`}<button type="button" class="copy">${lab}</button>`; const b = $('button', e); b.onclick = () => navigator.clipboard.writeText(CODE[e.dataset.code]).then(() => { b.textContent = 'Copied'; }, () => { b.textContent = 'Select the code and copy it by hand'; }).then(() => setTimeout(() => { b.textContent = lab; }, 1800)); });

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
