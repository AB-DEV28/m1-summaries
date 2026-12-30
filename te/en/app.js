'use strict';
{
  const CH = [
    ['What does “emerging technology” mean?', 'Life cycle, hype cycle, the TRL ladder in 3D'],
    ['Artificial intelligence', 'The accuracy trap, overfitting, CNN, FedAvg, lightweight models'],
    ['IoT and IoMT', 'Four layers in 3D, an MQTT broker, QoS under packet loss'],
    ['Blockchain', 'Real SHA-256 mining, a Merkle tree in 3D, PoW, PoS and BFT'],
    ['Extended reality', 'A room between the real and the virtual, and a 20 ms budget'],
    ['Cloud, Edge and Fog', 'Distribute the tasks, then cut the internet'],
    ['5G and 6G', 'A 3D antenna beam, slicing, and range by frequency'],
    ['Quantum, robots and twins', 'Bloch sphere, Bell, BB84, a warehouse robot, PID'],
    ['Security and responsibility', 'STRIDE, a risk matrix, differential privacy, the adoption decision']
  ];
  const SHORT = ['Intro', 'AI', 'IoT', 'Blockchain', 'XR', 'Cloud/Edge', '5G/6G', 'Quantum/Robots', 'Security'];
  const MORE = [['exam', 'Essay'], ['train', 'Trainer']];
  /* o/a: options and right index; n/t: number and tolerance; y: explanation */
  const Q = {
    1: [
      { q: 'What makes an innovation different from a mere idea?', o: ['It is completely new', 'It creates value once it is put into use', 'It is protected by a patent'], a: 1, y: 'The course definition: creates value once it is put into use.' },
      { q: 'Volunteer patients tested a project in a room that simulates a home. Which TRL group?', o: ['1–3', '4–6', '7–9'], a: 1, y: 'A relevant environment, not real operation: 5 or 6.' },
      { q: 'Which stage comes after the Peak of Inflated Expectations?', o: ['Slope of Enlightenment', 'Trough of Disillusionment', 'Plateau of Productivity'], a: 1, y: 'First the hype collapses, then understanding begins.' },
      { q: 'Which one is domain-specific?', o: ['Artificial intelligence', 'Internet of Things', 'Telemedicine', 'Blockchain'], a: 2, y: 'It is designed for a single sector: health.' },
      { q: 'Five technologies are all connected to each other. How many links at most?', n: 10, t: 0, y: '5 × 4 / 2. Every link is a trust point that must be protected.' },
      { q: 'Email is old. Is it obsolete?', o: ['Yes', 'No, it is established'], a: 1, y: 'Obsolete means a better solution has replaced it.' }
    ],
    2: [
      { q: 'TP = 40, FP = 10 and FN = 40. What is the recall in percent?', n: 50, t: .1, y: '40 / (40 + 40).' },
      { q: 'Training error is 2% and validation error is 25%. What is the problem?', o: ['Underfitting', 'Overfitting', 'No problem'], a: 1, y: 'The model memorised the training data. Try more data, regularization or a simpler model.' },
      { q: 'GPT is trained to predict the next token. Which type of learning is that?', o: ['Supervised', 'Self-supervised', 'Reinforcement'], a: 1, y: 'The data creates its own labels.' },
      { q: 'What does a client send in federated learning?', o: ['The raw data', 'Model updates', 'activations for every batch'], a: 1, y: 'The third option describes split learning.' },
      { q: 'A model with 7 billion parameters in INT4. How many GB for the weights?', n: 3.5, t: .02, y: '7×10⁹ × 0.5 bytes.' },
      { q: 'What does RAG do to hallucinations?', o: ['Eliminates them', 'Reduces them but does not eliminate them', 'Nothing, they are unrelated'], a: 1, y: 'The answer relies on retrieved documents, but the model can still misread them.' },
      { q: 'Which set do we use only once, at the very end?', o: ['Training', 'Validation', 'Test'], a: 2, y: 'Otherwise its estimate becomes optimistic.' }
    ],
    3: [
      { q: 'A notification on a phone screen is', o: ['actuator', 'a software alert', 'sensor'], a: 1, y: 'The physical actuator is the vibration motor or the loudspeaker.' },
      { q: 'Which subscription receives the heart rate of all beds in ward 1, and nothing else?', o: ['ward1/#', 'ward1/+/heartrate', '+/bed3/heartrate'], a: 1, y: 'The first one receives every measurement, and the third one receives bed 3 in all wards.' },
      { q: 'A message may arrive twice but is never lost. Which QoS?', n: 1, t: 0, y: 'at least once: duplicates come from a lost acknowledgement.' },
      { q: 'Which pair is correct?', o: ['MQTT over UDP, and CoAP over TCP', 'MQTT over TCP, and CoAP over UDP'], a: 1, y: 'As in the table on the slide.' },
      { q: 'Two systems exchange a file in the same format, but one reads glucose in mg/dL and the other in mmol/L. What is missing?', o: ['Technical interoperability', 'Syntactic interoperability', 'Semantic interoperability'], a: 2, y: 'Same format but a different meaning: a serious error.' },
      { q: 'A battery-free RFID tag gets its power from', o: ['the reader', 'the sun', 'a Wi-Fi network'], a: 0, y: 'That is why its range is short.' }
    ],
    4: [
      { q: 'A PBFT network has 10 nodes. How many Byzantine nodes can it tolerate?', n: 3, t: 0, y: '⌊(10 − 1) / 3⌋.' },
      { q: 'An attacker holds 60% of the hash power. What is the attacker unable to do?', o: ['Reorder the latest blocks', 'Censor transactions', 'Forge someone else’s signature'], a: 2, y: 'A signature requires the private key.' },
      { q: 'A Merkle tree holds 1024 transactions. How many hashes are in a proof?', n: 10, t: 0, y: 'log₂ 1024.' },
      { q: 'A faulty temperature sensor keeps writing 4 degrees to the chain. The chain', o: ['corrects the value', 'rejects it', 'stores it as it is'], a: 2, y: 'Oracle problem: it does not guarantee that inputs are true.' },
      { q: 'In Fabric, who decides the order of transactions?', o: ['Endorsing peers', 'Ordering service', 'Certificate Authority'], a: 1, y: 'endorsement is not ordering.' },
      { q: 'A single trusted organisation runs the ledger. The best choice is', o: ['Public blockchain', 'Consortium blockchain', 'An ordinary database'], a: 2, y: 'Choose the simplest architecture that meets the trust requirements.' },
      { q: 'What does slashing address?', o: ['Nothing-at-stake', 'Energy consumption', 'Block size'], a: 0, y: 'Cheating costs part of the stake.' }
    ],
    5: [
      { q: 'The stages take 3, 4, 2, 6 and 5 ms. What is the motion-to-photon latency in ms?', n: 20, t: 0, y: 'The sum.' },
      { q: 'A head turns at 200 degrees per second with 25 ms of latency. By how many degrees does the scene drift?', n: 5, t: .01, y: '200 × 0.025.' },
      { q: 'In the original definition by Milgram and Kishino, AR is', o: ['outside MR', 'part of MR', 'the same as VR'], a: 1, y: 'MR is everything between the two extremes.' },
      { q: 'The tracking cameras are on the headset itself', o: ['Inside-out', 'Outside-in'], a: 0, y: 'This is the common approach in untethered headsets.' },
      { q: 'The main cause of cybersickness', o: ['The weight of the headset', 'Conflict between the eyes and the inner ear', 'The colours'], a: 1, y: 'Motion the eyes see but the body does not feel, or the reverse.' },
      { q: 'A trainee must see the real machine with instructions added to it', o: ['VR', 'AR', 'Nothing'], a: 1, y: 'The simplest tool that does the job.' }
    ],
    6: [
      { q: 'You write the code and manage the data, while the provider manages the runtime and the operating system', o: ['IaaS', 'PaaS', 'SaaS'], a: 1, y: 'A ready-made platform.' },
      { q: 'How many essential characteristics does NIST give for the cloud?', n: 5, t: 0, y: 'Plus 3 service models and 4 deployment models.' },
      { q: 'What do containers on the same host share?', o: ['The operating system kernel', 'Nothing', 'The application'], a: 0, y: 'That is why they are lighter, with weaker isolation than a VM.' },
      { q: '100 sensors × 100 Hz × 10 bytes. How many Mb/s?', n: .8, t: .001, y: '100 × 100 × 10 × 8 = 800,000 b/s.' },
      { q: 'Stopping a dangerous machine: where is the first decision made?', o: ['Cloud', 'Fog', 'Edge'], a: 2, y: 'Lowest latency, and it works without a network.' },
      { q: 'The figure of 60–70% less network traffic is', o: ['a guarantee for every application', 'a result from selected health studies'], a: 1, y: 'Always read the footnote.' }
    ],
    7: [
      { q: 'A server is 600 km away. How many ms for a round trip in fibre alone? (200 km/ms)', n: 6, t: .01, y: '2 × 600 / 200.' },
      { q: 'Doubling the frequency in free space increases the loss by (dB, whole number)', n: 6, t: .05, y: '20 log₁₀ 2 = 6.02.' },
      { q: 'Thousands of meters sending one message every hour', o: ['eMBB', 'URLLC', 'mMTC'], a: 2, y: 'Device density.' },
      { q: 'A slice has 20 reserved units and a load of 25. What happens?', o: ['Performance is guaranteed because it is a slice', 'It gets congested'], a: 1, y: 'The guarantee comes from the resources, not from the name.' },
      { q: 'Which scenario is new in IMT-2030?', o: ['ISAC', 'eMBB', 'mMTC'], a: 0, y: 'Communication and sensing together.' },
      { q: 'An 8×8 antenna array. What is its gain in dB? (one decimal place)', n: 18.1, t: .05, y: '10 log₁₀ 64.' }
    ],
    8: [
      { q: 'α = 0.6 (real). What is the probability of measuring 1, in percent?', n: 64, t: .01, y: '1 − 0.36.' },
      { q: 'You measured a qubit and got 1, then immediately measured it again in the same basis', o: ['random again', '1 for certain'], a: 1, y: 'The measurement changed the state to 1.' },
      { q: 'The Grover speed-up', o: ['exponential', 'quadratic', 'linear'], a: 1, y: 'About √N queries.' },
      { q: 'Eve intercepts every BB84 photon. What QBER is expected, in percent?', n: 25, t: .1, y: 'A wrong basis half of the time, then an error in half of those.' },
      { q: 'Data flows automatically from the machine to the software and nothing goes back', o: ['Digital model', 'Digital shadow', 'Digital twin'], a: 1, y: 'One direction.' },
      { q: 'A P-only controller with a constant load', o: ['reaches the target exactly', 'keeps a permanent error'], a: 1, y: 'The I term removes it.' },
      { q: 'Classical algorithms that resist a quantum computer', o: ['QKD', 'PQC'], a: 1, y: 'Such as ML-KEM.' }
    ],
    9: [
      { q: 'Opening a file you are not allowed to see breaks', o: ['Confidentiality', 'Integrity', 'Availability'], a: 0, y: 'Confidentiality: authorised people only.' },
      { q: 'You logged in successfully, then you were refused the admin page. Who stopped you?', o: ['Authentication', 'Authorization', 'Accountability'], a: 1, y: 'Your identity is known, but the permission is missing.' },
      { q: 'Secrecy must last 20 years, migration takes 5, and a quantum computer arrives in 15 (assumption). How many years are exposed?', n: 10, t: 0, y: '20 + 5 − 15.' },
      { q: 'Likelihood = 3 and Impact = 5. What is the score?', n: 15, t: 0, y: 'The product.' },
      { q: 'A smaller ε in differential privacy means', o: ['more noise and stronger privacy', 'less noise and stronger privacy'], a: 0, y: 'The noise scale is 1/ε.' },
      { q: 'A technology is at TRL 9 but discriminates against a group of people. What is the decision?', o: ['Adopt, because it is mature', 'Do not adopt it before the problem is solved'], a: 1, y: 'Maturity does not replace responsibility.' }
    ]
  };
  const KEY = 'te-sim-quiz-v1'; let S = {}; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  /* accepts 0.75, 0,75 and 3/4 */
  const value = v => { const [a, b] = String(v).replace(/,/g, '.').replace('%', '').replace('−', '-').split('/').map(parseFloat); return b === undefined ? a : a / b; };
  const right = c => Q[c].filter((q, i) => S[c + '-' + i] && S[c + '-' + i].ok).length;
  const bidi = s => s.replace(/`([^`]+)`/g, (m, c) => `<code>${esc(c)}</code>`).split(/(<code>.*?<\/code>)/).map((p, i) => i % 2 ? p : p.replace(/(?!)/g, m => `<bdi dir="ltr">${m}</bdi>`)).join('');

  const toc = () => { $('#toc').innerHTML = CH.map(([t, d], i) => `<a href="#ch${i + 1}"><b>${i + 1}</b><strong>${t}</strong><em>${num(`${right(i + 1)}/${Q[i + 1].length}`)}</em><small>${d}</small></a>`).join(''); };
  $('#nav').innerHTML = `<a href="#home">Home</a>` + SHORT.map((t, i) => `<a href="#ch${i + 1}">${i + 1}. ${t}</a>`).join('') + MORE.map(([k, t]) => `<a href="#${k}">${t}</a>`).join('');

  function quiz(host) {
    const c = +host.dataset.quiz;
    host.innerHTML = `<h2>Test yourself</h2><p class="score" aria-live="polite"></p><ol>${Q[c].map((q, i) => `<li data-i="${i}"><p>${bidi(q.q)}</p><div class="opts">${q.o ? q.o.map((o, k) => `<button type="button" data-k="${k}">${/`|<\/?(?:b|i|bdi|code|br|em|strong)\b/.test(o) ? bidi(o) : ltr(esc(o))}</button>`).join('') : `<input id="q${c}-${i}" dir="ltr" inputmode="decimal" autocomplete="off" aria-label="Your answer" placeholder="…"><button type="button" class="go">Check</button>`}</div><div class="why" aria-live="polite"></div></li>`).join('')}</ol><div class="pager">${c > 1 ? `<a href="#ch${c - 1}">Previous: ${CH[c - 2][0]}</a>` : '<span></span>'}${c < CH.length ? `<a href="#ch${c + 1}">Next: ${CH[c][0]}</a>` : '<a href="#train">To the trainer</a>'}</div>`;
    const show = (li, i) => { const q = Q[c][i], s = S[c + '-' + i]; if (!s) return; if (q.o) $$('button', li).forEach((b, k) => { b.className = k === s.v ? (s.ok ? 'ok' : 'no') : ''; }); else $('input', li).value = s.v; $('.why', li).innerHTML = (s.ok ? '<b>Correct.</b> ' : '<b>Not yet.</b> ') + (s.ok ? bidi(q.y) : q.o ? 'Try another choice.' : 'Calculate again, or <button type="button" data-sol>show me the solution</button>'); };
    const score = () => { $('.score', host).innerHTML = `You answered ${num(right(c), 0)} of ${num(Q[c].length, 0)} correctly. Type the number only, for example <bdi dir="ltr">0.94</bdi>.`; };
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
