'use strict';
{
  const CH = [
    ['Complexity', 'Big O, loops, worst case, Master theorem in 3D'],
    ['Data structures', 'AVL and Red-Black step by step, Hash table in 3D'],
    ['Strings and compression', 'KMP, Boyer–Moore, Rabin–Karp, Huffman, LZW'],
    ['Design paradigms', 'Strassen and Knapsack in 3D, Greedy, probability'],
    ['Problem classes', 'P and NP, SAT on a cube, Hamiltonian in 3D, reductions']
  ];
  /* o: options + a: index of the right one, or n: number + t: tolerance */
  const Q = {
    1: [
      { q: 'We want 2n + 15 ≤ 3n. What is the smallest n₀?', n: 15, t: 0, y: '2n + 15 ≤ 3n means n ≥ 15.' },
      { q: 'T(n) = 9T(n/3) + n. What is the solution?', o: ['Θ(n)', 'Θ(n log n)', 'Θ(n²)', 'Θ(n³)'], a: 2, y: 'log₃ 9 = 2 > k = 1, so case 1: Θ(n²).' },
      { q: 'T(n) = 3T(n/4) + n log n. What is the solution?', o: ['Θ(n log n)', 'Θ(n log² n)', 'Θ(n^0.79)'], a: 0, y: 'log₄ 3 ≈ 0.79 < 1, so case 3 with p = 1: Θ(n log n).' },
      { q: 'Is 2^(2n) = O(2ⁿ)?', o: ['Yes', 'No'], a: 1, y: '2^(2n) = 2ⁿ · 2ⁿ, so no constant c satisfies c ≥ 2ⁿ for every n.' },
      { q: 'Insertion sort on a reversed array of 8 elements. How many comparisons?', n: 28, t: 0, y: '1 + 2 + … + 7 = 8 × 7 / 2 = 28' },
      { q: 'for i in range(n): for j in range(i + 1): op() with n = 10. How many times does op run?', n: 55, t: 0, y: 'n(n + 1)/2 = 55' },
      { q: 'T(n) = 2T(n/2) + n/log n. What is the solution?', o: ['Θ(n)', 'Θ(n log log n)', 'Θ(n log n)'], a: 1, y: 'log₂ 2 = k = 1 and p = −1, so Θ(n log log n).' }
    ],
    2: [
      { q: 'We insert 30, 10, 20 into an empty AVL tree. Which case is it?', o: ['LL', 'RR', 'LR', 'RL'], a: 2, y: '30 is left-heavy, and its child 10 is right-heavy.' },
      { q: 'What is the minimum number of nodes in an AVL tree of height 4?', n: 12, t: 0, y: 'N(h) = 1 + N(h−1) + N(h−2): 1, 2, 4, 7, 12' },
      { q: 'Which traversal of a BST gives the values in sorted order?', o: ['Pre-order', 'In-order', 'Post-order', 'BFS'], a: 1, y: 'Left (smaller), then the node, then right (larger).' },
      { q: 'In Red-Black: the new node is red, its parent is red, and its uncle is red. What do we do?', o: ['One rotation', 'Two rotations', 'Recolor and move up to the grandparent'], a: 2, y: 'The parent and uncle become black, the grandparent red, then we check again at the grandparent.' },
      { q: 'A Red-Black tree has black height 5. What is the minimum number of internal nodes?', n: 31, t: 0, y: '2^bh − 1 = 2⁵ − 1 = 31' },
      { q: 'M = 10 and h₂(k) = 7 − (k mod 7). What is the jump size for 4344?', n: 3, t: 0, y: '4344 mod 7 = 4, so 7 − 4 = 3. From the occupied slot 4 to slot 7.' },
      { q: 'α = 0.75 with no clustering. How many probes are expected for an insert?', n: 4, t: .01, y: '1 / (1 − 0.75) = 4' }
    ],
    3: [
      { q: 'What is the LPS value at the last character of ABABA?', n: 3, t: 0, y: 'ABA is both a prefix and a suffix, and its length is 3.' },
      { q: 'T = ANANANASANAN and P = ANANAS. How many comparisons does KMP save compared with Brute force?', n: 4, t: 0, y: 'Brute force makes 13 comparisons and KMP makes 9: 13 − 9 = 4.' },
      { q: 'Boyer–Moore: a mismatch at j = 5, and the text character is not in the pattern. By how many positions do we shift?', n: 6, t: 0, y: 'max(1, 5 − (−1)) = 6' },
      { q: 'Rabin–Karp: T = 3141592653589793, P = 26 and q = 11. How many spurious hits?', n: 3, t: 0, y: '15, 59 and 92 all leave remainder 4, just like 26.' },
      { q: 'Huffman for a message with A3 B5 C6 D4 E2. What is the message size in bits?', n: 45, t: 0, y: '3×3 + 5×2 + 6×2 + 4×2 + 2×3 = 45' },
      { q: 'A Prefix-free code. Is it always uniquely decodable?', o: ['Yes', 'No'], a: 0, y: 'No codeword is the prefix of another, so we know where each symbol ends as soon as we read it.' },
      { q: 'LZW on 21 consecutive letters A. How many codes do we write?', n: 6, t: 0, y: 'The strings get longer each time: 1 + 2 + 3 + 4 + 5 + 6 = 21' }
    ],
    4: [
      { q: 'How many multiplications does Strassen need for two 8×8 matrices if we split down to 1×1?', n: 343, t: 0, y: '7³ = 343 instead of 8³ = 512' },
      { q: 'How many calls does fib(5) make without Memoization?', n: 15, t: 0, y: 'C(n) = 1 + C(n−1) + C(n−2): 1, 1, 3, 5, 9, 15' },
      { q: 'Rod cutting: p = 1, 5, 8, 9 and length 4. What is the best price?', n: 10, t: 0, y: 'Two pieces 2 + 2: their price is 5 + 5 = 10' },
      { q: '0/1 Knapsack: wt = 1, 3, 4, 5, val = 1, 4, 5, 7 and W = 7. What is the best value?', n: 9, t: 0, y: 'Items 2 and 3: weight 3 + 4 = 7 and value 4 + 5 = 9.' },
      { q: 'Which criterion gives the optimum in Fractional Knapsack?', o: ['Largest profit', 'Smallest weight', 'Largest P/W'], a: 2, y: 'Profit per kilogram. The optimal profit in the lecture example is 55.33.' },
      { q: 'When do we choose Dynamic programming over Divide and Conquer?', o: ['When the subproblems are independent', 'When the same subproblems repeat', 'When n is small'], a: 1, y: 'Overlap is what makes storing results worthwhile.' },
      { q: 'What is the expected value of the sum of 10 dice?', n: 35, t: 0, y: 'Expectation is linear: 10 × 3.5 = 35' },
      { q: '50 customers get their hats back at random. How many do we expect to get their own hat?', n: 1, t: 0, y: '50 × 1/50 = 1 whatever the number is.' }
    ],
    5: [
      { q: '“Is there a set of items with value at least 100 and weight at most W?”', o: ['Decision', 'Search', 'Optimization'], a: 0, y: 'The answer is yes or no.' },
      { q: 'A SAT formula has 10 variables. How many assignments are possible?', n: 1024, t: 0, y: '2¹⁰ = 1024' },
      { q: 'We proved SAT ∝ X. What can we conclude?', o: ['X is in P', 'X is NP-hard', 'X is easier than SAT'], a: 1, y: 'If X could be solved fast, SAT could be solved fast too, so X is at least as hard.' },
      { q: 'When is an NP-hard problem also NP-complete?', o: ['If it is in NP', 'If it is in P', 'Always'], a: 0, y: 'NP-complete = NP-hard + belongs to NP.' },
      { q: 'What does NP mean?', o: ['Not polynomial', 'Nondeterministic polynomial', 'Nearly polynomial'], a: 1, y: 'We can verify a solution in polynomial time. And all of P is inside NP.' },
      { q: 'A polynomial algorithm for SAT has been found. What happens?', o: ['Nothing', 'P = NP', 'P ≠ NP'], a: 1, y: 'This is Cook’s theorem: SAT is in P if and only if P = NP.' }
    ]
  };
  const KEY = 'algo-sim-quiz-v1'; let S = {}; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  const right = c => Q[c].filter((q, i) => S[c + '-' + i] && S[c + '-' + i].ok).length;
  const bidi = s => s.replace(/<(?!\/?(?:bdi|b|i|br|code|span|em|strong|sub|sup|small|u|a)[ \/>])/g, m => `<bdi dir="ltr">${m.replace(/</g, '&lt;')}</bdi>`);

  const toc = () => { $('#toc').innerHTML = CH.map(([t, d], i) => `<a href="#ch${i + 1}"><b>${i + 1}</b><strong>${t}</strong><em>${num(`${right(i + 1)}/${Q[i + 1].length}`)}</em><small>${d}</small></a>`).join(''); };
  $('#nav').innerHTML = `<a href="#home">Home</a>` + CH.map(([t], i) => `<a href="#ch${i + 1}">${i + 1}. ${t}</a>`).join('');

  function quiz(host) {
    const c = +host.dataset.quiz;
    host.innerHTML = `<h2>Test yourself</h2><p class="score" aria-live="polite"></p><ol>${Q[c].map((q, i) => `<li data-i="${i}"><p>${bidi(q.q)}</p><div class="opts">${q.o ? q.o.map((o, k) => `<button type="button" data-k="${k}">${bidi(o)}</button>`).join('') : `<input id="q${c}-${i}" dir="ltr" inputmode="decimal" autocomplete="off" aria-label="Your answer" placeholder="…"><button type="button" class="go">Check</button>`}</div><div class="why" aria-live="polite"></div></li>`).join('')}</ol><div class="pager">${c > 1 ? `<a href="#ch${c - 1}">Previous: ${CH[c - 2][0]}</a>` : '<span></span>'}${c < CH.length ? `<a href="#ch${c + 1}">Next: ${CH[c][0]}</a>` : '<a href="#home">Back to contents</a>'}</div>`;
    const show = (li, i) => { const q = Q[c][i], s = S[c + '-' + i]; if (!s) return; if (q.o) $$('button', li).forEach((b, k) => { b.className = k === s.v ? (s.ok ? 'ok' : 'no') : ''; }); else $('input', li).value = s.v; $('.why', li).innerHTML = (s.ok ? '<b>Correct.</b> ' : '<b>Not yet.</b> ') + (s.ok ? bidi(q.y) : q.o ? 'Try another choice.' : 'Check the formula and calculate again, or <button type="button" data-sol>show me the solution</button>'); };
    const score = () => { $('.score', host).innerHTML = `Correct answers: ${num(right(c), 0)} of ${num(Q[c].length, 0)}. Where you type an answer, enter a number only.`; };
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
    $$('[data-code]', v).forEach(d => { const c = CODE[d.dataset.code]; d.innerHTML = `<button type="button" class="copy">Copy code</button><pre dir="ltr">${py(c)}</pre>`; const b = $('button', d); b.onclick = () => { const ok = t => { b.textContent = t; setTimeout(() => { b.textContent = 'Copy code'; }, 1800); }; try { navigator.clipboard.writeText(c).then(() => ok('Copied'), () => ok('Copy failed, select the text manually')); } catch (e) { ok('Copy failed, select the text manually'); } }; });
    /* build each simulation shortly before it scrolls into view */
    const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); const n = e.target.dataset.sim; try { SIM[n](e.target); } catch (x) { console.error(n, x); e.target.innerHTML = '<p class="no3d">This simulation could not run. Reload the page or try another browser.</p>'; } }), { rootMargin: '500px' });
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
