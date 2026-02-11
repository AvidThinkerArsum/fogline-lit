/* Scene 7: the logbook.
   Six paper tabs, six questions. Click a tab and the question is written on the left page and
   the answer on the right, as if by quill. The quill itself lets the visitor write their own
   question, which goes into the contact form. */
(() => {
  const section = document.getElementById('logbook');
  if (!section) return;
  const stage = document.getElementById('logStage');
  const boxEl = document.getElementById('logBox');
  const bubble = document.getElementById('logBubble');
  const left = document.getElementById('logLeft');
  const right = document.getElementById('logRight');
  const sound = window.FogSound || { play() {} };
  const IW = 1536, IH = 1024;
  const pct = (x, y, w, h) => `left:${x / IW * 100}%;top:${y / IH * 100}%;width:${w / IW * 100}%;height:${h / IH * 100}%`;
  // the writing lies on the pages as the camera sees them: each page is mapped onto its four corners in the picture
  // (top-left, top-right, bottom-right, bottom-left), so its lines run with the paper at the top of the page and at the foot
  const CORNERS = {
    'log-left': [[176, 386], [552, 360], [650, 820], [250, 856]],
    'log-right': [[556, 382], [921, 318], [988, 766], [662, 834]],
  };
  const quad = (el, q, s) => {
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q.map(([x, y]) => [x * s, y * s]);
    const w = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) * s, h = Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]) * s;
    const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
    const den = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / den, k = (dx1 * dy3 - dx3 * dy1) / den;
    const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
    const m = [a / w, d / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1];
    el.style.cssText = `left:0;top:0;width:${w.toFixed(2)}px;height:${h.toFixed(2)}px;transform:matrix3d(${m.map((v) => +v.toFixed(6)).join(',')})`;
  };
  // the press (index.html, #logPress) is drawn for a picture at full width: its depth shrinks and grows with the book
  const press = [...document.querySelectorAll('#logPress [data-k]')].flatMap((el) => el.dataset.k.split(' ').map((k) => [el, k, +el.getAttribute(k)]));
  new ResizeObserver(() => {
    const s = boxEl.clientWidth / IW;
    if (s) press.forEach(([el, k, v]) => el.setAttribute(k, (v * s).toFixed(3)));
    boxEl.style.setProperty('--s', s.toFixed(4));
    if (s) boxEl.querySelectorAll('.log-page').forEach((el) => { const c = Object.keys(CORNERS).find((k) => el.classList.contains(k)); if (c) quad(el, CORNERS[c], s); });
  }).observe(boxEl);

  const Q = [
    { tab: 'AI?', q: '“Made with AI.” Won’t it look generic?', a: 'The opposite. Generic comes from templates. AI lets us draw, write and build custom things that used to cost too much to do by hand. People with taste make every decision; AI does the heavy lifting.' },
    { tab: 'Time', q: 'How long does it take?', a: 'Your first screen takes 72 hours. Say yes, and the finished page is ready within 10 days, on any plan, counted from when we have your 25% and your photos. If we’re late, Care is free for a year.' },
    { tab: 'You', q: 'What do I need to give you?', a: 'A 30-minute call, a short questionnaire, and any photos or logos you already have. No logo? No photos? That’s fine. We make them.' },
    { tab: 'Unsure', q: 'What if I don’t like it?', a: 'Not the first screen? You owe nothing. After that, changes are unlimited until you love it. If the finished page still isn’t right, you can walk away: we keep the 25%, and you never owe the rest.' },
    { tab: 'Own', q: 'Do I own it?', a: 'Yes. Your words, your images, your domain, your site. If you ever leave Care, we hand you everything.' },
    { tab: 'Care', q: 'What does “any update” in Care cover?', a: 'Anything a business needs month to month: text, prices, photos, hours, a new offer, a new section. A full redesign or a brand-new page is quoted on its own.' },
  ];
  const TABS = [[962, 346], [988, 410], [1014, 474], [1040, 538], [1068, 602], [1094, 674]];

  const esc = (v) => v.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  // each paragraph is typed a line at a time, left to right: the question at a steady pace, the longer answer
  // on the right-hand page quicker. The lines are found after layout, so they break exactly where the page does.
  const lineUp = (p) => {
    const words = p.textContent.trim().split(/\s+/);
    p.innerHTML = words.map((w) => `<span class="wd">${esc(w)}</span>`).join(' ');
    const lines = [];
    let top = null;
    p.querySelectorAll('.wd').forEach((s) => {
      if (top === null || Math.abs(s.offsetTop - top) > 2) { lines.push([]); top = s.offsetTop; }
      lines[lines.length - 1].push(s.textContent);
    });
    p.innerHTML = lines.map((l) => `<span class="ln">${esc(l.join(' '))}</span>`).join('');
    return [...p.querySelectorAll('.ln')];
  };
  const typeOut = (page, start, perChar, min) => {
    let t = start;
    page.querySelectorAll('.write').forEach((p) => {
      lineUp(p).forEach((ln) => {
        const d = Math.max(min, ln.textContent.length * perChar);
        ln.style.animation = `write ${d.toFixed(2)}s linear ${t.toFixed(2)}s forwards`;
        t += d + .06;
      });
      t += .12;
    });
    return t;
  };
  const write = (l, r, loud = true) => {
    left.innerHTML = l; right.innerHTML = r;
    const mid = typeOut(left, .15, .035, .28);
    const end = typeOut(right, mid + .1, .02, .22);
    // quiet typing for exactly as long as the words take to appear
    if (loud) sound.play('softtype', { delay: .1, dur: end - .1 });
  };
  write('<p class="no write">The Keeper’s log</p><p class="q write d2">Questions people ask before they trust us.</p>',
    '<p class="a write d3">Pick a tab on the right edge. Each one is a question someone really asked, and the answer we gave them.</p>', false);

  /* ---------- notes ---------- */
  let timer = 0;
  const note = (html, ix, iy, ms = 3000) => {
    bubble.querySelector('p').innerHTML = html; bubble.hidden = false;
    bubble.style.animation = 'none'; void bubble.offsetWidth; bubble.style.animation = '';
    const br = boxEl.getBoundingClientRect(), sr = stage.getBoundingClientRect(), s = br.width / IW;
    const px = br.left - sr.left + ix * s, py = br.top - sr.top + iy * s;
    const sw = stage.clientWidth, bw = Math.min(bubble.offsetWidth, sw - 24), lft = px > sw * .6;
    bubble.style.left = Math.max(12, Math.min(sw - bw - 12, lft ? px - bw - 16 : px + 16)) + 'px';
    bubble.style.top = Math.max(12, Math.min(stage.clientHeight - bubble.offsetHeight - 12, py - bubble.offsetHeight / 2)) + 'px';
    clearTimeout(timer); timer = setTimeout(() => { bubble.hidden = true; }, ms);
  };
  const add = (label, b, fn) => {
    const [x, y, w, h] = b;
    const el = document.createElement('button');
    el.type = 'button'; el.className = 'sc-hit'; el.style.cssText = pct(x, y, w, h);
    el.dataset.label = label; el.setAttribute('aria-label', label);
    el.addEventListener('click', (e) => fn(e, x + w / 2, y + h / 2));
    boxEl.append(el);
    return el;
  };

  // the Keeper leans over to read what's being written
  const owl = window.KeeperPerch?.('logbook', boxEl.querySelector('.stage-img'));
  const read = (ms) => { owl?.lean(-.075, ms); owl?.look(1000, 560, ms); };

  /* ---------- the tabs ---------- */
  const labels = [];
  Q.forEach((item, i) => {
    const [x, y] = TABS[i];
    const lab = document.createElement('span');
    lab.className = 'log-tab-label'; lab.textContent = item.tab; lab.style.cssText = pct(x - 2, y + 4, 62, 40);
    boxEl.append(lab); labels.push(lab);
    const hit = add(`Question ${i + 1}: ${item.q}`, [x - 6, y - 4, 84, 56], () => {
      labels.forEach((l, j) => l.classList.toggle('on', j === i));
      read(3400);
      write(`<p class="no write">No. 0${i + 1}</p><p class="q write d2">${esc(item.q)}</p>`,
        `<p class="a write d3">${esc(item.a)}</p><p class="sig write d3">— the Keeper</p>`);
    });
    hit.dataset.tab = i;
  });

  /* ---------- phones: the book is a picture there, so the same questions are listed under it, big enough to tap and read ---------- */
  const list = document.createElement('div');
  list.className = 'log-list';
  list.innerHTML = `<ul>${[...Q, { q: 'Ask your own question' }].map((it, i) => `<li><button type="button" aria-expanded="false" aria-controls="logRead${i}">${esc(it.q)}</button><div class="log-read" id="logRead${i}" hidden>${it.a ? `<p>${esc(it.a)}</p>`
    : '<textarea rows="4" maxlength="400" aria-label="Write your question" placeholder="Write it here…"></textarea><button type="button" class="btn btn-small">Send it with your note →</button>'}</div></li>`).join('')}</ul>`;
  stage.after(list);
  const rows = [...list.querySelectorAll('li > button')];
  rows.forEach((b, i) => b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') !== 'true';
    rows.forEach((o) => { const on = o === b && open; o.setAttribute('aria-expanded', on); o.nextElementSibling.hidden = !on; });
    if (open && Q[i]) boxEl.querySelector(`.sc-hit[data-tab="${i}"]`).click(); // the book writes it too
  }));
  const carry = (v) => {
    const msg = document.querySelector('#form textarea[name="message"]');
    if (v && msg) msg.value = (msg.value ? msg.value + '\n\n' : '') + 'A question from the logbook: ' + v;
    sound.play('chime', { gain: .4 });
    document.getElementById('start')?.scrollIntoView({ behavior: 'smooth' });
  };
  list.querySelector('.btn').addEventListener('click', () => carry(list.querySelector('textarea').value.trim()));

  /* ---------- the quill: write your own ---------- */
  add('Quill · ask your own', [1120, 196, 236, 380], () => {
    if (list.offsetHeight) { if (rows[6].getAttribute('aria-expanded') !== 'true') rows[6].click(); rows[6].scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    labels.forEach((l) => l.classList.remove('on'));
    read(5000);
    sound.play('softtype', { delay: .4, dur: .9 });
    left.innerHTML = '<p class="no write">No. 07</p><p class="q write d2">Your question.</p>';
    typeOut(left, .15, .035, .28);
    right.innerHTML = '<textarea id="logAsk" rows="5" maxlength="400" aria-label="Write your question" placeholder="Write it here…"></textarea><button type="button" id="logSend">Send it with your note →</button>';
    const ta = document.getElementById('logAsk');
    setTimeout(() => ta.focus({ preventScroll: true }), 300);
    document.getElementById('logSend').addEventListener('click', () => {
      carry(ta.value.trim());
    });
  });

  /* ---------- the rest of the desk ---------- */
  add('The Keeper', [1252, 322, 214, 352], (e, cx, cy) => {
    sound.play('hoot', { x: e.clientX }); read(1600);
    note('Do we only work around Seattle? We’re based here and love meeting in person in Seattle, Bellevue, Redmond and Woodinville. But we work with businesses anywhere.', cx, cy);
  });
  add('Lamp', [96, 20, 470, 340], (e, cx, cy) => {
    const off = section.classList.toggle('lamp-off');
    sound.play('clunk', { x: e.clientX, gain: .6 });
    note(off ? 'Lamp off. Some questions are easier to ask in the dark. The quill still works.' : 'Lamp on.', cx, cy);
  });
  add('Window', [1100, 0, 436, 200], (e, cx, cy) => { sound.play('whoosh', { x: e.clientX, gain: .35 }); note('Dark already. We answer questions until late.', cx, cy); });
  add('Old logbooks', [0, 96, 200, 226], (e, cx, cy) => { sound.play('softtype', { x: e.clientX, dur: .5, gain: .8 }); note('Every question we’ve ever been asked. Most of them were some version of “will people actually remember us?” Yes.', cx, cy); });

  /* ---------- arriving: the live logbook slides in from the right while the ticket is carried over ----------
     Same eased path as the box office leaving (ticket.js), so the two move as one strip. */
  const pin = section.querySelector('.log-pin');
  const entry = document.getElementById('tmExit');
  const smooth = (u) => u * u * (3 - 2 * u);
  const PATH = [[.3, 1.1], [.33, 1], [.78, 0]];
  const slideX = (p) => {
    if (p <= PATH[0][0]) return PATH[0][1];
    for (let i = 1; i < PATH.length; i++) if (p <= PATH[i][0]) {
      const [t0, a] = PATH[i - 1], [t1, b] = PATH[i];
      return a + (b - a) * smooth((p - t0) / (t1 - t0));
    }
    return 0;
  };
  // two passes move this pin (coming in from the box office, and the first moment of leaving for opening night); whichever holds it lets it go
  const exit = document.getElementById('logExit');
  let holder = null;
  const inside = (el) => { const r = el.getBoundingClientRect(); return r.top < 0 && r.bottom > innerHeight; };
  const hold = (who, x) => {
    if (!holder) section.style.minHeight = '100svh'; // keep its place on the page while the pin is lifted out of it (the pin's own height, whatever the window does)
    holder = who; pin.classList.add('held'); section.style.zIndex = 2;
    pin.style.transform = x ? `translateX(${(x * 100).toFixed(2)}vw)` : '';
  };
  const letGo = (who) => {
    if (holder !== who) return;
    holder = null; pin.classList.remove('held'); section.style.zIndex = ''; section.style.minHeight = ''; pin.style.transform = '';
  };
  entry?.addEventListener('pass', (e) => {
    const p = e.detail;
    if (pin && p > .3 && p < 1 && inside(entry)) hold('in', slideX(p)); else letGo('in');
  });
  // leaving: its picture fades in over it in the first moments of the next pass, so it waits, exactly where the picture is, until that's done
  exit?.addEventListener('pass', (e) => {
    const p = e.detail;
    if (pin && p > 0 && p < .06 && inside(exit)) hold('out', 0); else letGo('out');
  });
  addEventListener('scroll', () => {
    if (holder === 'in' && entry && !inside(entry)) letGo('in');
    if (holder === 'out' && exit && !inside(exit)) letGo('out');
  }, { passive: true });
})();
