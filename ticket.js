/* Scene 7: the box office.
   Pinned like the stage, and the scroll runs it: the crank turns as you scroll, one turn for every line the
   ticket prints, each line with its own price. Then a coin drops in for Care, and the stamp reserves it.
   The dial on the machine, or the two tabs on the ticket, pick the plan. Dragging the crank round scrolls the
   page, so turning it yourself and scrolling are the same thing.
   On phones (and with reduced motion) nothing is pinned: the ticket prints by itself when the machine comes into view.
   Arriving, the live box office is held still under the velvet; leaving, it slides away to the logbook while the
   ticket is torn off and carried over. */
(() => {
  const section = document.getElementById('ticket');
  if (!section) return;
  const pin = section.querySelector('.tm-pin');
  const stage = document.getElementById('tmStage');
  const boxEl = document.getElementById('tmBox');
  const bubble = document.getElementById('tmBubble');
  const ticket = document.getElementById('tmTicket');
  const ink = document.getElementById('tmInk');
  const form = document.getElementById('form');
  const mover = document.getElementById('tmMove');
  const items = [...document.querySelectorAll('#tmSteps li')];
  const tabs = [...section.querySelectorAll('.tm-plans button')];
  const sound = window.FogSound || { play() {} };
  const IW = 1536, IH = 1024, TAU = Math.PI * 2;
  const pct = (x, y, w, h) => `left:${x / IW * 100}%;top:${y / IH * 100}%;width:${w / IW * 100}%;height:${h / IH * 100}%`;
  const esc = (v) => v.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const still = () => document.documentElement.classList.contains('film-still');
  const narrow = () => innerWidth <= 760 || innerWidth / innerHeight < 1.2;
  const pinned = () => !still() && !narrow();
  let name = '';
  try { name = (localStorage.getItem('fogline-name') || '').trim(); } catch (e) {}
  document.addEventListener('fogline-name', (e) => { name = (e.detail || '').trim(); render(); });
  new ResizeObserver(() => boxEl.style.setProperty('--s', (boxEl.clientWidth / IW).toFixed(4))).observe(boxEl);

  /* ---------- the three plans, each line with its own price ---------- */
  const PLANS = {
    landing: { title: 'Landing', no: '0001', sub: 'One page · built to convert', price: '$3,370', care: ['Care, monthly · optional', '$95/mo'],
      say: 'Landing: one page that makes you the obvious choice.', lines: [
      ['Discovery & positioning', '$480'], ['Copywriting', '$860'], ['Art direction & imagery', '$1,140'],
      ['Build, motion & mobile', '$690'], ['Launch, search & analytics', '$200']] },
    flagship: { title: 'Flagship', no: '0002', sub: 'Up to five pages · interactive centerpiece', price: '$8,140', care: ['Care, first 3 months', 'Included'],
      say: 'Flagship: up to five pages and an interactive centerpiece, like the scenes on this site.', lines: [
      ['Discovery & brand positioning', '$920'], ['Long-form copy, 5 pages', '$1,640'], ['Identity, art direction & imagery', '$2,380'],
      ['Interactive centerpiece & build', '$2,160'], ['Integrations & conversion setup', '$540'], ['Launch, search & analytics', '$500']] },
    signature: { title: 'Signature', no: '0003', sub: 'Up to ten pages · the whole journey', price: '$15,400', care: ['Care, first year', 'Included'],
      say: 'Signature: the whole journey, scene by scene. We take one at a time.', lines: [
      ['Discovery & full brand story', '$1,760'], ['Long-form copy, 10 pages', '$2,840'], ['Full identity & brand guide', '$2,480'],
      ['Illustrated world or short videos', '$3,620'], ['Scene-by-scene journey & build', '$3,340'], ['Bookings, events & launch', '$1,360']] },
  };
  let plan = 'landing', printed = 0, care = false, stamped = false;
  const rows = () => {
    const p = PLANS[plan];
    return [
      ['h', 'Fogline Studio'], ['h', 'Seattle · Bellevue · Redmond'], ['rule'],
      ['h big', `${p.title} No. ${p.no}`], ['h', p.sub], ['rule'],
      ...p.lines.map(([a, b]) => ['', a, b]),
      ['rule'], ['total', 'Total', p.price], ['note', '25% once you love your first screen. The rest when it’s finished.'], ['note', 'Every line is real work. Thank you for checking.'],
    ];
  };
  const total = () => rows().length;
  function render(fresh = -1) {
    const r = rows().slice(0, printed);
    if (!r.length) ticket.innerHTML = '<p class="tm-empty">Your ticket prints here. Turn the crank.</p>';
    else {
      ticket.innerHTML = r.map(([c, a, b], i) => { const n = i === fresh ? ' new' : ''; return c === 'rule' ? `<div class="tm-row rule${n}"></div>`
        : `<p class="tm-row ${c}${n}">${b ? `<span>${esc(a)}</span><span>${esc(b)}</span>` : esc(a)}</p>`; }).join('')
        + (care && printed >= total() ? `<p class="tm-row tm-care"><span>${PLANS[plan].care[0]}</span><span>${PLANS[plan].care[1]}</span></p>` : '')
        + (stamped && printed >= total() ? `<p class="tm-stamp">Reserved<br>${esc(name || 'for you')}</p>` : '');
    }
    section.classList.toggle('inked', printed > 0);
    feed(printed ? MIN + (printed / total()) * (MAX - MIN) : 0);
  }

  /* ---------- the paper strip ----------
     The picture already has a short curl of paper out of the slot. The printed ticket carries it on: along the
     counter (seen from above, so a length of paper looks half as long), over the counter's edge, and hanging down
     its front, darker there because the lamp is above. L is the real length printed beyond the picture's own paper. */
  const MIN = 60, LIE = 92, MAX = 205;
  const BASE = [[866, 798], [1026, 811]];          // where the picture's paper is still whole: our strip starts here and covers its scalloped end
  const at = (side, L) => {
    const [bx, by] = BASE[side];
    if (L <= LIE) return [bx - .25 * L * .5, by + L * .5];
    return [bx - .25 * LIE * .5, by + LIE * .5 + (L - LIE)];
  };
  const edge = (side, L, step = 8) => { const pts = []; for (let l = 0; l < L; l += step) pts.push(at(side, l)); pts.push(at(side, L)); return pts; };
  const f1 = (v) => v.toFixed(1);
  const stripBody = document.getElementById('stripBody'), stripShade = document.getElementById('stripShade');
  const stripClip = document.getElementById('stripClipPath'), stripPrint = document.getElementById('stripPrint');
  const stripHang = document.getElementById('stripHang'), stripFold = document.getElementById('stripFold');
  let shown = 0, goal = 0, raf = 0;
  const draw = (L) => {
    if (L < 1) { [stripBody, stripShade, stripClip, stripPrint, stripFold].forEach((e) => e.setAttribute('d', '')); stripHang.setAttribute('d', ''); ink.style.top = '-20%'; return; }
    const left = edge(0, L), right = edge(1, L);
    const [lx, ly] = left[left.length - 1], [rx, ry] = right[right.length - 1];
    // the torn end: the same little scallops as the picture's, cut up into the paper
    let end = '', n = 11;
    for (let i = 0; i < n; i++) {
      const t0 = i / n, t1 = (i + 1) / n;
      const ax = rx + (lx - rx) * t0, ay = ry + (ly - ry) * t0, bx = rx + (lx - rx) * t1, by = ry + (ly - ry) * t1;
      const mx = (ax + bx) / 2, my = (ay + by) / 2;
      end += ` L${f1(mx + (ax - mx) * .45)} ${f1(my + (ay - my) * .45)} A5 5 0 0 0 ${f1(mx - (ax - mx) * .45)} ${f1(my - (ay - my) * .45)} L${f1(bx)} ${f1(by)}`;
    }
    const d = 'M' + left[0].map(f1).join(' ') + ' L' + right[0].map(f1).join(' ')
      + right.slice(1).map((p) => ' L' + p.map(f1).join(' ')).join('') + end
      + left.slice(0, -1).reverse().map((p) => ' L' + p.map(f1).join(' ')).join('') + ' Z';
    stripBody.setAttribute('d', d); stripClip.setAttribute('d', d);
    // its shadow: under the end while it lies on the counter, on the counter's front behind it once it hangs
    const hang = Math.max(0, L - LIE);
    stripShade.setAttribute('d', d); stripShade.setAttribute('transform', `translate(${f1(4 + hang * .05)} ${f1(3 + Math.min(hang, 30) * .1)})`);
    // over the edge: the fold catches the lamp, and below it the paper is in shadow
    const [fl, fr] = [at(0, LIE), at(1, LIE)];
    if (L > LIE) {
      stripFold.setAttribute('d', `M${f1(fl[0])} ${f1(fl[1] - 1)}L${f1(fr[0])} ${f1(fr[1] - 1)}`);
      stripHang.setAttribute('d', `M${f1(fl[0] - 20)} ${f1(fl[1])}L${f1(fr[0] + 20)} ${f1(fr[1])}L${f1(fr[0] + 20)} 1024L${f1(fl[0] - 20)} 1024Z`);
    } else { stripFold.setAttribute('d', ''); stripHang.setAttribute('d', ''); }
    // the printing: rows of words, closer together where the paper lies flat
    let pr = '';
    for (let l = 18, row = 0; l < L - 10; l += 10, row++) {
      const [ax, ay] = at(0, l), [bx, by] = at(1, l), w = bx - ax;
      // a line of type: a few words on the left, the price on the right; every so often a dashed rule
      const words = row % 6 === 5 ? [...Array(13)].map((_, i) => [.1 + i * .062, .13 + i * .062])
        : [[.1, .19 + (row % 3) * .03], [.24 + (row % 3) * .03, .36 + (row % 2) * .06], [.42 + (row % 2) * .06, .5 + (row % 4) * .03], [.78 - (row % 2) * .04, .9]];
      words.forEach(([u, v]) => { pr += `M${f1(ax + w * u)} ${f1(ay + (by - ay) * u)}L${f1(ax + w * v)} ${f1(ay + (by - ay) * v)}`; });
    }
    stripPrint.setAttribute('d', pr);
    // the stamp sits just above the torn end
    const sy = Math.max(at(0, L)[1], at(1, L)[1]) - (L > LIE ? 44 : 30);
    ink.style.top = (sy / 1024 * 100) + '%';
    ink.style.left = ((lx + rx) / 2 / 1536 * 100 - 4.25) + '%';
    ink.style.transform = `rotate(${L > LIE ? -5 : -10}deg)`;
  };
  const tick = () => {
    shown += (goal - shown) * .2;
    if (Math.abs(goal - shown) < .5) shown = goal;
    draw(shown);
    raf = shown === goal ? 0 : requestAnimationFrame(tick);
  };
  function feed(L) {
    goal = L;
    if (!shown && L) shown = Math.min(L, MIN); // the first line appears at once, covering the picture's own end
    if (still()) { shown = goal; draw(goal); return; }
    if (!raf) raf = requestAnimationFrame(tick);
  }

  /* ---------- notes ---------- */
  let timer = 0;
  const note = (html, ix, iy, ms = 3200) => {
    bubble.querySelector('p').innerHTML = html; bubble.hidden = false;
    bubble.style.animation = 'none'; void bubble.offsetWidth; bubble.style.animation = '';
    const br = boxEl.getBoundingClientRect(), sr = stage.getBoundingClientRect(), s = br.width / IW;
    const px = br.left - sr.left + ix * s, py = br.top - sr.top + iy * s;
    const sw = stage.clientWidth, bw = Math.min(bubble.offsetWidth, sw - 24), left = px > sw * .6;
    bubble.style.left = Math.max(12, Math.min(sw - bw - 12, left ? px - bw - 16 : px + 16)) + 'px';
    bubble.style.top = Math.max(12, Math.min(stage.clientHeight - bubble.offsetHeight - 12, py - bubble.offsetHeight / 2)) + 'px';
    clearTimeout(timer); timer = setTimeout(() => { bubble.hidden = true; }, ms);
  };

  /* ---------- printing, Care, the stamp ---------- */
  let printTimer = 0;
  const setPrinted = (n, x) => {
    n = clamp(Math.round(n), 0, total());
    if (n === printed) return;
    const more = n > printed;
    printed = n;
    render(more ? n - 1 : -1);
    if (!more) return;
    section.classList.add('printing');
    clearTimeout(printTimer); printTimer = setTimeout(() => section.classList.remove('printing'), 450);
    sound.play('tick', { x, gain: .4 });
    if (n === total()) sound.play('chime', { x, delay: .2, gain: .4 });
  };
  const setCare = (on, loud) => {
    if (care === on) return;
    care = on;
    section.classList.toggle('coined', on);
    if (on && loud) { sound.play('clink', { delay: .62, gain: .55 }); sound.play('clink', { delay: .74, gain: .3 }); sound.play('bell', { delay: .95, gain: .18 }); }
    render();
  };
  // the Keeper nods it through
  const owl = window.KeeperPerch?.('ticket', section.querySelector('.stage-img'));
  const setStamp = (on, loud) => {
    if (stamped === on) return;
    stamped = on;
    ink.textContent = 'RESERVED';
    ink.classList.toggle('on', on);
    section.classList.toggle('stamped', on);
    if (on && loud) sound.play('clunk', { gain: .8 });
    if (on) setTimeout(() => owl?.nod(), 450);
    render();
  };

  /* ---------- the plan ---------- */
  const paintDial = () => {
    section.dataset.plan = plan;
    document.getElementById('dialName').textContent = PLANS[plan].title.toUpperCase();
    document.getElementById('dialPrice').textContent = PLANS[plan].price;
    tabs.forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.plan === plan)));
    // the order form asks for the plan on the ticket
    const radio = form?.querySelector(`input[name=interest][value^="${PLANS[plan].title}"]`);
    if (radio) radio.checked = true;
  };
  paintDial();
  const setPlan = (p, x) => {
    if (p === plan) return;
    plan = p;
    paintDial();
    sound.play('clunk', { x, gain: .5 });
    if (pinned()) { printed = Math.min(printed, total()); render(); update(); }
    else { printed = Math.min(printed, total()); render(); if (played) play(); }
  };
  tabs.forEach((t) => t.addEventListener('click', (e) => setPlan(t.dataset.plan, e.clientX)));
  section.querySelectorAll('.tm-cmp-top b').forEach((b) => b.addEventListener('click', (e) => setPlan(b.dataset.plan, e.clientX)));

  /* ---------- the crank turns ----------
     The arm and the wooden handle are cut out of the picture. The arm turns about the end of its axle in the plane
     of the machine's side, which we see at an angle, so its circle is squashed and slanted (B below); the handle
     rides on the arm's tip without turning, the way a real crank handle does. Where they stood is filled with
     the blurred room behind them, blended from just above to just below. At rest nothing is drawn. */
  const THROW = [[1238, 555], [1251, 557], [1262, 572], [1265, 595], [1268, 627], [1273, 645], [1287, 646], [1288, 691], [1264, 689], [1253, 679], [1248, 659], [1244, 602], [1238, 588]];
  const HANDLE = [[1287, 648], [1300, 647], [1320, 646], [1345, 641], [1368, 640], [1384, 645], [1392, 658], [1392, 690], [1384, 700], [1360, 707], [1330, 703], [1305, 698], [1288, 693]];
  const A = [1240, 572], TIP = [1281, 668], KX = .45, SH = .43;
  const pic = new Image();
  pic.src = 'art/ticket-machine.webp';
  const mx = mover.getContext('2d');
  const bounds = (pts, m = 4) => {
    const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
    const x = Math.floor(Math.min(...xs)) - m, y = Math.floor(Math.min(...ys)) - m;
    return [x, y, Math.ceil(Math.max(...xs)) + m - x, Math.ceil(Math.max(...ys)) + m - y];
  };
  const trace = (c, pts, ox, oy) => { c.moveTo(pts[0][0] - ox, pts[0][1] - oy); pts.slice(1).forEach((q) => c.lineTo(q[0] - ox, q[1] - oy)); c.closePath(); };
  const R = 2;
  const cut = (pts) => {
    const [x, y, w, h] = bounds(pts), f = pic.naturalWidth / IW;
    const c = document.createElement('canvas'); c.width = w * R; c.height = h * R;
    const g = c.getContext('2d'); g.scale(R, R);
    g.drawImage(pic, x * f, y * f, w * f, h * f, 0, 0, w, h);
    g.globalCompositeOperation = 'destination-in'; g.beginPath(); trace(g, pts, x, y); g.fill();
    return { c, x, y, w, h };
  };
  // the room behind the crank: each column blended from the colour just above it to the colour just below it
  const fill = () => {
    const pts = THROW.concat(HANDLE), [x, y, w, h] = bounds(pts, 10), f = pic.naturalWidth / IW;
    const src = document.createElement('canvas'); src.width = w; src.height = h;
    const sg = src.getContext('2d', { willReadFrequently: true });
    sg.drawImage(pic, x * f, y * f, w * f, h * f, 0, 0, w, h);
    const d = sg.getImageData(0, 0, w, h), px = d.data;
    const band = (r0) => Array.from({ length: w }, (_, cx) => {
      const acc = [0, 0, 0]; let n = 0;
      for (let r = r0; r < r0 + 4; r++) for (let dx = -6; dx <= 6; dx++) {
        const xx = clamp(cx + dx, 0, w - 1), i = (r * w + xx) * 4;
        acc[0] += px[i]; acc[1] += px[i + 1]; acc[2] += px[i + 2]; n++;
      }
      return acc.map((v) => v / n);
    });
    const top = band(0), bot = band(h - 4);
    for (let r = 0; r < h; r++) {
      const t = r / (h - 1), u = t * t * (3 - 2 * t);
      for (let cx = 0; cx < w; cx++) {
        const i = (r * w + cx) * 4, grain = (Math.random() - .5) * 6;
        for (let ch = 0; ch < 3; ch++) px[i + ch] = top[cx][ch] + (bot[cx][ch] - top[cx][ch]) * u + grain;
        px[i + 3] = 255;
      }
    }
    sg.putImageData(d, 0, 0);
    const c = document.createElement('canvas'); c.width = w * R; c.height = h * R;
    const g = c.getContext('2d'); g.scale(R, R);
    g.filter = 'blur(2px)'; g.drawImage(src, 0, 0); g.filter = 'none';
    const m = document.createElement('canvas'); m.width = c.width; m.height = c.height;
    const mg = m.getContext('2d'); mg.scale(R, R); mg.filter = 'blur(2px)'; mg.lineWidth = 7; mg.lineJoin = 'round';
    [THROW, HANDLE].forEach((q) => { mg.beginPath(); trace(mg, q, x, y); mg.fill(); mg.stroke(); });
    g.globalCompositeOperation = 'destination-in'; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(m, 0, 0);
    return { c, x, y, w, h };
  };
  const SP = {};
  const prep = () => {
    if (SP.arm || !pic.naturalWidth) return;
    SP.arm = cut(THROW); SP.handle = cut(HANDLE); SP.room = fill();
    drawCrank(angle, true);
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); pic.decode().then(prep, () => {}); } }, { rootMargin: '150% 0px' });
    io.observe(section);
  } else pic.decode().then(prep, () => {});
  let K = 1;
  new ResizeObserver(() => {
    const dpr = Math.min(2, devicePixelRatio || 1);
    K = mover.clientWidth / IW * dpr; mover.width = Math.round(mover.clientWidth * dpr); mover.height = Math.round(mover.clientHeight * dpr);
    drawCrank(angle, true);
  }).observe(mover);
  let angle = 0;
  function drawCrank(th, force) {
    if (th === angle && !force) return;
    angle = th;
    mx.setTransform(1, 0, 0, 1, 0, 0); mx.clearRect(0, 0, mover.width, mover.height);
    const a = ((th % TAU) + TAU) % TAU;
    if (!SP.arm || a < .003 || TAU - a < .003) return;
    mx.setTransform(K, 0, 0, K, 0, 0);
    const r = SP.room; mx.drawImage(r.c, r.x, r.y, r.w, r.h);
    // where the handle is: a turn in the slanted, squashed plane of the machine's side, B·R(a)·B⁻¹ with B = [[KX, SH], [0, 1]]
    const c = Math.cos(a), s = Math.sin(a), p = KX * c + SH * s;
    const m11 = p / KX, m12 = -p * SH / KX + (-KX * s + SH * c), m21 = s / KX, m22 = -s * SH / KX + c;
    const vx = TIP[0] - A[0], vy = TIP[1] - A[1], L0 = Math.hypot(vx, vy);
    const wx = m11 * vx + m12 * vy, wy = m21 * vx + m22 * vy, L = Math.hypot(wx, wy);
    // the arm points at it, shortened along its length as it swings toward you (a rod foreshortens; it doesn't get thinner)
    const k = Math.max(.3, L / L0) - 1, ux = vx / L0, uy = vy / L0;
    const turn = Math.atan2(wy, wx) - Math.atan2(vy, vx), rc = Math.cos(turn), rs = Math.sin(turn);
    const s11 = 1 + k * ux * ux, s12 = k * ux * uy, s22 = 1 + k * uy * uy;
    mx.save(); mx.translate(A[0], A[1]);
    mx.transform(rc * s11 - rs * s12, rs * s11 + rc * s12, rc * s12 - rs * s22, rs * s12 + rc * s22, 0, 0);
    mx.translate(-A[0], -A[1]);
    mx.drawImage(SP.arm.c, SP.arm.x, SP.arm.y, SP.arm.w, SP.arm.h); mx.restore();
    mx.drawImage(SP.handle.c, SP.handle.x + A[0] + wx - TIP[0], SP.handle.y + A[1] + wy - TIP[1], SP.handle.w, SP.handle.h);
  }

  /* ---------- the scroll runs it ---------- */
  const STEPS = [0, .17, .62, .74];
  const P0 = .19, P1 = .56, CARE = .64, STAMP = .76;
  const GO = [.04, .35, .67, .8]; // where each numbered step takes you
  const progress = () => {
    const r = section.getBoundingClientRect(), run = section.offsetHeight - innerHeight;
    return run < 10 ? 1 : clamp(-r.top / run);
  };
  const goStep = (n) => {
    if (!pinned()) { play(); return; }
    const run = section.offsetHeight - innerHeight;
    scrollTo({ top: section.getBoundingClientRect().top + scrollY + run * GO[n - 1], behavior: 'smooth' });
  };
  items.forEach((li, i) => li.querySelector('button').addEventListener('click', () => goStep(i + 1)));
  let step = -1;
  const showStep = (n) => {
    if (n === step) return;
    step = n; section.dataset.step = n;
    items.forEach((li, i) => {
      li.classList.toggle('done', i < n - 1); li.classList.toggle('now', i === n - 1);
      const b = li.querySelector('button');
      if (i === n - 1) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
  };
  let zoneCare = null, zoneStamp = null;
  const run = (p) => {
    showStep(STEPS.filter((t) => p >= t).length);
    const k = clamp((p - P0) / (P1 - P0));
    setPrinted(k * total());
    drawCrank(k * total() * TAU);
    // Care and the stamp follow the scroll when it crosses their spot; in between, a click can change them
    const zc = p >= CARE, zs = p >= STAMP;
    if (zc !== zoneCare) { const first = zoneCare === null; zoneCare = zc; setCare(zc, !first); }
    if (zs !== zoneStamp) { zoneStamp = zs; setOrdering(zs); }
  };

  /* ---------- phones and reduced motion: it prints by itself once you can see it ---------- */
  let played = false, playRaf = 0, playTimers = [];
  function play() {
    if (pinned()) return;
    played = true;
    cancelAnimationFrame(playRaf); playTimers.forEach(clearTimeout); playTimers = [];
    if (still()) { printed = total(); showStep(4); setCare(true, false); render(); return; }
    if (!sent) setStamp(false);
    setCare(false); printed = 0; render(); showStep(2);
    const N = total(), per = 190, t0 = performance.now();
    const tick = (now) => {
      const lines = Math.min(N, (now - t0) / per);
      setPrinted(Math.floor(lines));
      drawCrank(lines * TAU);
      if (lines < N) { playRaf = requestAnimationFrame(tick); return; }
      drawCrank(0);
      playTimers.push(setTimeout(() => { showStep(3); setCare(true, true); }, 500));
      playTimers.push(setTimeout(() => showStep(4), 1700));
    };
    playRaf = requestAnimationFrame(tick);
  }
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !played && !pinned()) play(); }, { threshold: .55 }).observe(stage);

  /* ---------- the parts you can touch ---------- */
  const add = (cls, label, b, fn) => {
    const [x, y, w, h] = b;
    const el = document.createElement('button');
    el.type = 'button'; el.className = 'tm-hit ' + cls; el.style.cssText = pct(x, y, w, h);
    el.dataset.label = label; el.setAttribute('aria-label', label);
    if (fn) el.addEventListener('click', (e) => fn(e, x + w / 2, y + h / 2));
    boxEl.append(el);
    return el;
  };
  add('', 'Dial · pick a plan', [878, 484, 188, 188], (e, cx, cy) => {
    const all = Object.keys(PLANS);
    setPlan(all[(all.indexOf(plan) + 1) % all.length], e.clientX);
    note(PLANS[plan].say, cx, cy);
  });

  // the crank: drag it round and the page scrolls with it (a turn for each line); a click moves on a step
  const crank = add('crank', 'Crank · turn to print', [1192, 500, 290, 240]);
  const lineRun = () => (section.offsetHeight - innerHeight) * (P1 - P0) / total();
  let last = null, dragged = false, spun = 0;
  const pointAngle = (e) => {
    const r = boxEl.getBoundingClientRect(), s = r.width / IW;
    return Math.atan2(e.clientY - (r.top + A[1] * s), e.clientX - (r.left + A[0] * s));
  };
  crank.addEventListener('pointerdown', (e) => { last = pointAngle(e); dragged = false; spun = 0; try { crank.setPointerCapture(e.pointerId); } catch (err) {} });
  crank.addEventListener('pointermove', (e) => {
    if (last === null) return;
    const a = pointAngle(e); let d = a - last; last = a;
    if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU;
    spun += Math.abs(d);
    if (spun > .25) dragged = true;
    if (!dragged) return;
    section.classList.add('cranked');
    if (pinned()) scrollBy(0, d / TAU * lineRun());
    else if (Math.floor((spun - Math.abs(d)) / TAU) !== Math.floor(spun / TAU)) { setPrinted(printed + 1, e.clientX); }
    if (!pinned()) drawCrank(spun);
  });
  const nudge = () => { section.classList.add('cranked'); if (pinned()) goStep(clamp(step + 1, 2, 4)); else play(); };
  crank.addEventListener('pointerup', () => { if (last !== null && !dragged) nudge(); if (!pinned()) drawCrank(0); last = null; });
  crank.addEventListener('pointercancel', () => { last = null; });
  crank.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nudge(); } });

  add('', 'Coin slot · add Care', [1116, 382, 74, 62], (e, cx, cy) => {
    setCare(!care, true);
    if (!care) sound.play('tick', { x: e.clientX });
    note(care ? 'Care: $95 a month after launch. Hosting, upkeep, and any update you text us, usually done within a business day.' : 'Care taken off. You can add it any time.', cx, cy);
  });
  add('', 'Stamp · reserve it', [1118, 262, 80, 124], (e, cx, cy) => {
    if (printed < total()) { note('Print the whole ticket first. Turn the crank.', cx, cy); sound.play('tick', { x: e.clientX }); return; }
    if (sent) { note(`Already stamped${name ? ` for <b>${esc(name)}</b>` : ''}. We’ll be in touch within a business day.`, cx, cy); return; }
    sound.play('tick', { x: e.clientX });
    toOrder();
  });
  add('', 'Card slot', [926, 398, 162, 34], (e, cx, cy) => {
    sound.play('clink', { x: e.clientX, gain: .4 });
    note('Different budget? Slip us your number. We’d rather scope something smart together than lose a good business over a figure. <a href="#start">Tell us →</a>', cx, cy);
  });
  add('', 'Bulb', [820, 280, 92, 136], (e, cx, cy) => { sound.play('hum', { x: e.clientX, gain: .5 }); note('It lights up while it prints. No hidden lines, no surprise fees.', cx, cy); });
  add('', 'The Keeper', [955, 80, 165, 300], (e, cx, cy) => { sound.play('hoot', { x: e.clientX }); owl?.nod(); note('A traditional agency would charge well into five figures for this and take months. We show our sums.', cx, cy); });
  add('', 'Bell', [495, 700, 118, 130], (e, cx, cy) => {
    sound.play('bell', { x: e.clientX, gain: .5, });
    note('Ding. A question about a line? The logbook is next door, and every question we get is in it.', cx, cy);
  });
  add('', 'Lamp', [1215, 0, 321, 190], (e, cx, cy) => {
    const off = section.classList.toggle('lamp-off');
    sound.play('clunk', { x: e.clientX, gain: .5 });
    note(off ? 'Lamp off. The prices are still there in the dark. That’s the point.' : 'Lamp on.', cx, cy);
  });

  /* ---------- step 4: the order form. Sending it is what brings the stamp down ---------- */
  let ordering = false, sent = false;
  function setOrdering(on) {
    if (on === ordering) return;
    ordering = on;
    section.classList.toggle('ordering', on);
    if (on && pinned()) sound.play('whoosh', { gain: .25 });
  }
  const toOrder = () => {
    if (!pinned()) { document.getElementById('start').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    const run = section.offsetHeight - innerHeight, top = section.getBoundingClientRect().top + scrollY, to = top + run * GO[3];
    // from far off, jump straight into the box office (smooth scrolling through the passages would set their glides off), then ease the last bit
    if (Math.abs(to - scrollY) > innerHeight * 1.5) {
      document.documentElement.style.scrollBehavior = 'auto';
      scrollTo(0, to + (to > scrollY ? -1 : 1) * run * .1);
      document.documentElement.style.scrollBehavior = '';
    }
    requestAnimationFrame(() => scrollTo({ top: to, behavior: 'smooth' }));
  };
  document.getElementById('tmBack')?.addEventListener('click', () => goStep(2));
  form?.addEventListener('sent', (e) => {
    sent = true;
    const who = (e.detail?.business || e.detail?.name || '').trim();
    if (who) name = who;
    printed = total(); setStamp(true, true);
    sound.play('bell', { delay: .35, gain: .3 });
  });
  // every "Start your page" on the site leads here now
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href="#start"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    if (PLANS[a.dataset.preset]) setPlan(a.dataset.preset);
    toOrder();
  });

  /* ---------- its own music: a slow waltz, a little warmer than the workshop's music box ---------- */
  let boothOn = false;
  const music = () => {
    const r = section.getBoundingClientRect();
    const v = (r.top < innerHeight * .5 && r.bottom > innerHeight * .5) || pin.classList.contains('held');
    if (v !== boothOn) { boothOn = v; sound.booth?.(v ? 1 : 0); }
  };
  function update() { music(); if (pinned()) run(progress()); }
  let rq = 0;
  addEventListener('scroll', () => { if (!rq) rq = requestAnimationFrame(() => { rq = 0; update(); }); }, { passive: true });
  addEventListener('resize', update);
  document.addEventListener('fogline-sound', () => { boothOn = false; music(); });
  render();
  update();

  /* ---------- arriving and leaving: the live box office, never a picture of it ----------
     Arriving, it waits under the velvet, held exactly where it will be, so the velvet lifts straight off it.
     Leaving, the ticket is torn off and carried to the logbook while the box office slides away to the left,
     on the same path as the logbook coming in (logbook.js), so the two move as one strip. */
  const entry = document.getElementById('curExit');
  const exitEl = document.getElementById('tmExit');
  const fly = exitEl?.querySelector('.pfly-ticket');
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
  let holder = null;
  const hold = (who, x) => {
    holder = who; pin.classList.add('held'); section.style.zIndex = 2;
    pin.style.transform = x ? `translateX(${(x * 100).toFixed(2)}vw)` : '';
  };
  const letGo = (who) => {
    if (holder !== who) return;
    holder = null; pin.classList.remove('held'); section.style.zIndex = ''; pin.style.transform = '';
  };
  const inside = (el) => { const r = el.getBoundingClientRect(); return r.top < 0 && r.bottom > innerHeight; };
  entry?.addEventListener('pass', (e) => {
    const p = e.detail;
    if (p > .4 && p < 1 && inside(entry)) hold('in', 0); else letGo('in');
  });
  let copied = false, torn = false;
  exitEl?.addEventListener('pass', (e) => {
    const p = e.detail;
    if (p > 0 && p < 1 && !copied && fly) {
      fly.innerHTML = `<div class="tm-ticket">${ticket.innerHTML}</div>`;
      copied = true;
    }
    if (p <= 0 || p >= 1) { copied = false; if (fly) fly.innerHTML = ''; }
    const on = p > 0 && p < 1 && inside(exitEl);
    const t = on && p > .04;
    if (t !== torn) {
      torn = t; section.classList.toggle('torn', t);
      if (t) { sound.play('tear', { gain: .7 }); sound.play('whoosh', { delay: .25, gain: .35 }); }
    }
    if (on) hold('out', Math.min(0, slideX(p) - 1)); else letGo('out');
  });
  addEventListener('scroll', () => {
    if (holder === 'in' && entry && !inside(entry)) letGo('in');
    if (holder === 'out' && exitEl && !inside(exitEl)) { letGo('out'); torn = false; section.classList.remove('torn'); }
  }, { passive: true });
})();
