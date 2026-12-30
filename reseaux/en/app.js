'use strict';
{
  const CH = [
    ['Subnetting', 'The mask bit by bit, 256 addresses in 3D, and an exam trainer'],
    ['VLSM', 'Each subnet gets a mask that fits its size'],
    ['VLANs', 'Broadcast in 3D, trunk, router-on-a-stick'],
    ['Routing table and static routes', 'The longest mask wins, and the forgotten return route'],
    ['Distance Vector and RIP', 'Bellman-Ford, count to infinity, Split horizon'],
    ['Transport layer: TCP', 'Sockets, Seq and ACK numbers, FDM and TDM in 3D'],
    ['Flow and congestion', 'rwnd, the cost of congestion, Tahoe and Reno'],
    ['Cisco lab', 'Labs 2, 3 and 4: type the commands and test ping']
  ];
  /* o: options + a: index of the right one, n: number + t: tolerance, or s: exact text */
  const Q = {
    1: [
      { q: 'What is the Net ID of 192.168.0.109/28? (slide 22 question)', s: '192.168.0.96', y: 'The step is 256 − 240 = 16, and the largest multiple that does not exceed 109 is 96.' },
      { q: 'Lab 02: we want 12 subnets from 172.16.0.0/16. Write the new mask.', s: '255.255.240.0', y: '2^4 = 16 ≥ 12, so /20.' },
      { q: 'Lab 02: we borrowed 5 bits from a /24. How many usable hosts are in each subnet?', n: 6, t: 0, y: '3 bits remain: 2^3 − 2 = 6. And there are 32 subnets.' },
      { q: 'Why do we subtract 2 in the formula 2^h − 2?', o: ['For the router and the switch', 'For the network address and the broadcast address', 'As a spare'], a: 1, y: 'All host bits 0 is the Net ID, and all 1 is the broadcast.' },
      { q: 'What is the broadcast of the subnet 192.168.10.64/26?', s: '192.168.10.127', y: '64 + 64 − 1 = 127.' },
      { q: 'Are 192.168.254.61 and 192.168.254.66 in the same subnet with /28?', o: ['yes', 'no'], a: 1, y: '61 is in subnet 48, and 66 is in subnet 64. They need a router.' }
    ],
    2: [
      { q: 'A subnet has 27 hosts. Which mask fits best?', o: ['/28', '/27', '/26'], a: 1, y: '2^5 − 2 = 30 ≥ 27, so 32 − 5 = 27.' },
      { q: 'A link between two routers. Which mask fits best?', o: ['/30', '/29', '/28'], a: 0, y: 'Two usable addresses are enough.' },
      { q: 'Where do we start in VLSM?', o: ['With the smallest subnet', 'With the largest subnet'], a: 1, y: 'So that each subnet falls on a boundary of its own size, and none overlap.' },
      { q: 'After 192.168.10.0/27, where does subnet A, which needs 13 hosts, start?', s: '192.168.10.32', y: 'The first one took 32 addresses: 0 to 31. The second one is 192.168.10.32/28.' },
      { q: 'How many addresses does the whole lesson example use?', n: 76, t: 0, y: '32 + 16 + 16 + 4 + 4 + 4 = 76.' },
      { q: 'What is the first host in the subnet 192.168.10.224/27? (slide 28 got it wrong)', s: '192.168.10.225', y: 'First host = Net ID + 1. Address 223 belongs to the previous subnet.' }
    ],
    3: [
      { q: 'Lab 03, exercise 1: three VLANs on one switch. How many broadcast domains for the five computers?', n: 3, t: 0, y: 'Each VLAN is a broadcast domain.' },
      { q: 'Which port carries several VLANs with 802.1Q tags?', o: ['access', 'trunk'], a: 1, y: 'An access port is for one computer in one VLAN, with no tag.' },
      { q: 'Is a trunk enough for a computer in VLAN 10 to reach a computer in VLAN 20?', o: ['yes', 'No, we need a router'], a: 1, y: 'Different VLANs mean different networks.' },
      { q: 'Lab 03, exercise 3: split 10.10.0.0/16 into 16 subnets. What is the mask length?', n: 20, t: 0, y: 'We borrow 4 bits: 16 + 4 = 20.' },
      { q: 'What is the last usable address in 10.10.16.0/20?', s: '10.10.31.254', y: 'The next subnet is 10.10.32.0, so the broadcast is 10.10.31.255.' },
      { q: 'When passing through a router, what stays unchanged?', o: ['MAC addresses', 'IP addresses', 'TTL'], a: 1, y: 'MAC addresses change at every hop, and TTL goes down by 1.' }
    ],
    4: [
      { q: 'Two routes match the destination: /16 and /20. Which one is chosen?', o: ['/16', '/20', 'The one with the lowest metric'], a: 1, y: 'Longest prefix match: the most specific wins.' },
      { q: 'What does the route 0.0.0.0/0 mean?', o: ['A local network', 'default route', 'A wrong route'], a: 1, y: 'It matches everything, so it is used when nothing else matches.' },
      { q: 'PC1 sends to PC2, the request arrives but there is no reply. What do you check first?', o: ['The return route', 'The cable color', 'The device name'], a: 0, y: 'Every path needs a return path.' },
      { q: 'Lab 04 (1): how many lines does tracert show from PC1 to PC2?', n: 4, t: 0, y: 'R1, then R2, then R3, then PC2 itself.' },
      { q: 'Which command specifies an exit-interface?', o: ['ip route 192.168.10.0 255.255.255.0 s0/0/0', 'ip route 192.168.10.0 255.255.255.0 10.0.12.1'], a: 0, y: 'The first gives an interface name, and the second a next-hop address.' },
      { q: 'Which end of the serial link needs a clock rate?', o: ['DTE', 'DCE'], a: 1, y: 'The DCE is the end that provides the clock.' }
    ],
    5: [
      { q: 'Lesson example: d(u,z) = min{2+5, 1+3, 5+3}. How much?', n: 4, t: 0, y: 'The path through x.' },
      { q: 'In the A, B, C, D example: what is the cost from A to D at T = 1?', n: 28, t: 0, y: '23 + 5 via C. At T = 2 it becomes 10 via B.' },
      { q: 'What is the largest valid hop count in RIP?', n: 15, t: 0, y: '16 means unreachable.' },
      { q: 'How many seconds between two RIP table updates?', n: 30, t: 0, y: 'Over UDP, port 520.' },
      { q: 'What does split horizon do?', o: ['It advertises the route with cost 16 to the neighbor it came from', 'It does not advertise the route to the neighbor it came from', 'It splits the network'], a: 1, y: 'The first choice is poison reverse.' },
      { q: 'Lab 04: R3 learned 192.168.12.0 with 1 from R2. How many hops to 192.168.10.0?', n: 2, t: 0, y: '1 + 1 = 2, and the handout wrote 1 by mistake. The proof is its own [120/2].' },
      { q: 'BGP is which type of protocol?', o: ['Distance vector inside an AS', 'Link state', 'Path vector between autonomous systems'], a: 2, y: 'RIP and OSPF work inside an AS, and BGP between them.' }
    ],
    6: [
      { q: 'What identifies a TCP connection socket?', o: ['The destination port only', 'The destination IP and port', 'Four values: source and destination IP and port'], a: 2, y: '4-tuple.' },
      { q: 'A segment has Seq = 92 and 8 bytes. What ACK is expected?', n: 100, t: 0, y: '92 + 8 = 100: the next expected byte.' },
      { q: 'A 500,000-byte file, MSS = 1,000, first byte 0. What is the Seq of the third segment?', n: 2000, t: 0, y: '(3 − 1) × 1000.' },
      { q: 'A 500,000-byte file and MSS = 1,000. How many segments?', n: 500, t: 0, y: '500,000 / 1,000.' },
      { q: 'B received a duplicate segment. What does it do?', o: ['It stores it twice', 'It discards it and resends the ACK', 'It closes the connection'], a: 1, y: 'It detects the duplicate from the Seq number.' },
      { q: 'Which technique wastes time slots when a source is silent?', o: ['Synchronous TDM', 'Asynchronous TDM', 'FDM'], a: 0, y: 'The slot is always reserved for its owner.' }
    ],
    7: [
      { q: 'RcvBuffer = 64, LastByteRcvd = 50, and LastByteRead = 20. What is rwnd?', n: 34, t: 0, y: '64 − (50 − 20) = 34.' },
      { q: 'MSS = 500 bytes, RTT = 200 ms and cwnd = 1. How many kbps?', n: 20, t: .5, y: '4000 bits / 0.2 s = 20 kbps.' },
      { q: 'cwnd = 12, then 3 duplicate ACKs. What does ssthresh become?', n: 6, t: 0, y: 'Half of 12.' },
      { q: 'After a timeout, what does cwnd become (in MSS)?', n: 1, t: 0, y: 'In both Tahoe and Reno.' },
      { q: 'cwnd is smaller than ssthresh. Which phase is it? (slide 85 question)', o: ['Slow start', 'Congestion avoidance', 'Fast recovery'], a: 0, y: 'The window doubles every RTT.' },
      { q: 'Scenario 2b at 0.5R: how much original data gets through?', o: ['R/2', 'R/3', 'R/4'], a: 1, y: 'The other 0.166R is retransmission. R/4 belongs to 2c.' },
      { q: 'What protects the receiver’s buffer from overflowing?', o: ['Flow control', 'Congestion control'], a: 0, y: 'The first protects the receiver, and the second protects the network.' }
    ],
    8: [
      { q: 'You are at R1> and want configuration mode. Which two commands?', o: ['enable then configure terminal', 'configure terminal then enable', 'login then setup'], a: 0, y: 'From > to # and then to (config)#.' },
      { q: 'A router interface has an IP but its state is administratively down. What is missing?', o: ['clock rate', 'no shutdown', 'ip routing'], a: 1, y: 'Router interfaces are off by default.' },
      { q: 'Which command must come before ip address on a subinterface?', o: ['encapsulation dot1Q', 'switchport mode trunk', 'no shutdown'], a: 0, y: 'Otherwise IOS rejects the address.' },
      { q: 'Which command shows the VLANs and their ports?', o: ['show ip route', 'show vlan brief', 'show version'], a: 1, y: 'Trunk ports do not appear there; use show interfaces trunk.' },
      { q: 'In show ip route, what does [120/2] mean?', o: ['120 hops and cost 2', 'Administrative distance 120 and hop count 2', 'Port 120'], a: 1, y: '120 is for RIP, 1 for a static route, and 0 for a connected one.' },
      { q: 'Why does ping fail between HR-PC and Sales-PC in Lab 02 (2)?', o: ['Because the switch is faulty', 'Because they are in two different subnets and there is no router', 'Because the mask is wrong'], a: 1, y: 'The computer looks for a gateway, and does not use ARP for an address outside its own subnet.' }
    ]
  };
  const KEY = 'reseaux-sim-quiz-v1'; let S = {}; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  /* accepts 0.75, 0,75 and 3/4 */
  const value = v => { const [a, b] = String(v).replace(/,/g, '.').replace('%', '').replace('−', '-').split('/').map(parseFloat); return b === undefined ? a : a / b; };
  const right = c => Q[c].filter((q, i) => S[c + '-' + i] && S[c + '-' + i].ok).length;
  const bidi = s => s.replace(/`([^`]+)`/g, (m, c) => `<code>${esc(c)}</code>`).split(/(<code>.*?<\/code>)/).map((p, i) => i % 2 ? p : p.replace(/(?!)/g, m => `<bdi dir="ltr">${m}</bdi>`)).join('');

  const toc = () => { $('#toc').innerHTML = CH.map(([t, d], i) => `<a href="#ch${i + 1}"><b>${i + 1}</b><strong>${t}</strong><em>${num(`${right(i + 1)}/${Q[i + 1].length}`)}</em><small>${d}</small></a>`).join(''); };
  $('#nav').innerHTML = `<a href="#home">Home</a>` + CH.map(([t], i) => `<a href="#ch${i + 1}">${i + 1}. ${t}</a>`).join('');

  function quiz(host) {
    const c = +host.dataset.quiz;
    host.innerHTML = `<h2>Test yourself</h2><p class="score" aria-live="polite"></p><ol>${Q[c].map((q, i) => `<li data-i="${i}"><p>${bidi(q.q)}</p><div class="opts">${q.o ? q.o.map((o, k) => `<button type="button" data-k="${k}">${/`|<\/?(?:b|i|bdi|code|br|em|strong)\b/.test(o) ? bidi(o) : ltr(esc(o))}</button>`).join('') : `<input id="q${c}-${i}" dir="ltr" inputmode="decimal" autocomplete="off" aria-label="Your answer" placeholder="…"><button type="button" class="go">Check</button>`}</div><div class="why" aria-live="polite"></div></li>`).join('')}</ol><div class="pager">${c > 1 ? `<a href="#ch${c - 1}">Previous: ${CH[c - 2][0]}</a>` : '<span></span>'}${c < CH.length ? `<a href="#ch${c + 1}">Next: ${CH[c][0]}</a>` : '<a href="#home">Back to the index</a>'}</div>`;
    const show = (li, i) => { const q = Q[c][i], s = S[c + '-' + i]; if (!s) return; if (q.o) $$('button', li).forEach((b, k) => { b.className = k === s.v ? (s.ok ? 'ok' : 'no') : ''; }); else $('input', li).value = s.v; $('.why', li).innerHTML = (s.ok ? '<b>Correct.</b> ' : '<b>Not yet.</b> ') + (s.ok ? bidi(q.y) : q.o ? 'Try another choice.' : 'Calculate again, or <button type="button" data-sol>show me the solution</button>'); };
    const score = () => { $('.score', host).innerHTML = `You answered ${num(right(c), 0)} of ${num(Q[c].length, 0)} correctly. Type only the number or address, for example <bdi dir="ltr">14</bdi> or <bdi dir="ltr">192.168.0.96</bdi>.`; };
    const answer = (li, v) => { const i = +li.dataset.i, q = Q[c][i]; S[c + '-' + i] = q.o ? { v, ok: v === q.a } : q.s ? { v, ok: v.replace(/\s/g, '') === q.s } : { v, ok: Math.abs(value(v) - q.n) <= q.t + 1e-9 }; save(); show(li, i); score(); toc(); };
    host.onclick = e => { const b = e.target.closest('button'); if (!b) return; const li = b.closest('li'); if ('sol' in b.dataset) $('.why', li).innerHTML = bidi(Q[c][li.dataset.i].y); else if (b.dataset.k) answer(li, +b.dataset.k); else if ($('input', li).value.trim()) answer(li, $('input', li).value.trim()); };
    host.onkeydown = e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.value.trim()) answer(e.target.closest('li'), e.target.value.trim()); };
    $$('li', host).forEach((li, i) => show(li, i)); score();
  }

  /* program listings with a copy button */
  $$('[data-code]').forEach(e => { const lab = e.dataset.only || 'Copy the code'; e.innerHTML = `${e.dataset.only ? '' : `<pre>${esc(CODE[e.dataset.code])}</pre>`}<button type="button" class="copy">${lab}</button>`; const b = $('button', e); b.onclick = () => navigator.clipboard.writeText(CODE[e.dataset.code]).then(() => { b.textContent = 'Copied'; }, () => { b.textContent = 'Select the code and copy it by hand'; }).then(() => setTimeout(() => { b.textContent = lab; }, 1800)); });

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
