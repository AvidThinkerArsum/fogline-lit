/* Scene 1: the lighthouse.
   One still picture, brought to life in code: drifting fog you can wipe away, a lamp with a sweeping beam,
   an owl who watches your cursor, and thirteen parts to find, each with a note from the Keeper. */
(() => {
  const hero = document.getElementById('top');
  const scene = document.getElementById('scene');
  const hits = document.getElementById('hits');
  const canvas = document.getElementById('fog');
  if (!hero || !scene || !canvas) return;
  const fx = scene.querySelector('.scene-fx');
  const bubble = document.getElementById('bubble');
  const foundEl = document.getElementById('found');
  const soundBtn = document.getElementById('soundToggle');
  const sound = window.FogSound || { play() {}, ambience() {}, set() {}, on: false };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'off';
  const touch = matchMedia('(hover: none)').matches;
  const IW = 1536, IH = 1024;
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };

  if (touch) { const how = hero.querySelector('.hero-how'); if (how) how.textContent = 'Then tap anything on the lighthouse. Rub the fog away.'; }

  /* ---------- where the picture sits on screen ---------- */
  let box = { x: 0, y: 0, s: 1 }, sw = 0, sh = 0;
  const measure = () => {
    const sr = scene.getBoundingClientRect(), br = scene.querySelector('.scene-box').getBoundingClientRect();
    sw = sr.width; sh = sr.height;
    box = { x: br.left - sr.left, y: br.top - sr.top, s: br.width / IW };
  };
  // picture coordinates -> page coordinates inside the hero (for the Keeper's notes)
  const toHero = (ix, iy) => {
    const sr = scene.getBoundingClientRect(), hr = hero.getBoundingClientRect();
    return { x: sr.left - hr.left + box.x + ix * box.s, y: sr.top - hr.top + box.y + iy * box.s };
  };

  /* ---------- the Keeper's notes ---------- */
  let bubbleTimer = 0;
  const note = (html, at, ms = 3000) => {
    const p = bubble.querySelector('p');
    p.innerHTML = html;
    bubble.hidden = false;
    bubble.style.animation = 'none'; void bubble.offsetWidth; bubble.style.animation = '';
    const pt = toHero(at[0], at[1]);
    const hw = hero.clientWidth;
    const bw = Math.min(bubble.offsetWidth || 300, hw - 24);
    const left = pt.x > hw * .5;
    let x = left ? pt.x - bw - 22 : pt.x + 22;
    x = Math.max(12, Math.min(hw - bw - 12, x));
    const y = Math.max(80, Math.min(hero.clientHeight - bubble.offsetHeight - 70, pt.y - bubble.offsetHeight / 2));
    bubble.style.left = x + 'px'; bubble.style.top = y + 'px';
    bubble.style.setProperty('--ox', left ? '100%' : '0%');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => { bubble.hidden = true; }, ms);
  };

  /* ---------- lamp ---------- */
  let lit = false, glow = 0, glowAt = 0; // glow follows the lever: the beam comes up once the arm has landed
  const setLamp = (on, x) => {
    lit = on; glowAt = performance.now() + 240;
    scene.classList.toggle('lit', on);
    sound.play('creak', { x, gain: .22 });
    sound.play('clunk', { x, delay: .24 }); // the arm reaches the end of its travel
    if (on) { sound.play('hum', { x, delay: .3 }); sound.play('chime', { x, delay: .55, gain: .5 }); }
    store.set('fogline-lamp', on ? 'on' : 'off');
  };

  /* ---------- the business name, threaded through the page ---------- */
  const title = hero.querySelector('.hero-title');
  const input = document.getElementById('bizname');
  const tidy = (v) => v.replace(/\s+/g, ' ').trim().slice(0, 28);
  const esc = (v) => v.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const submitBtn = document.querySelector('#namebox button');
  const showName = (name) => {
    const yours = document.getElementById('yours'); // looked up each time: the headline is rebuilt after its intro
    if (yours) { yours.textContent = name || 'Yours'; yours.classList.toggle('named', !!name); }
    title?.setAttribute('aria-label', `Most websites are lost in the fog. ${name || 'Yours'} won't be.`);
    if (name) document.documentElement.dataset.biz = name; else delete document.documentElement.dataset.biz;
    document.dispatchEvent(new CustomEvent('fogline-name', { detail: name }));
  };
  let current = '';
  // with the box emptied, the button offers to forget the name
  const paintBtn = () => { submitBtn.textContent = !tidy(input.value) && current ? 'Clear name' : 'Light it up'; };
  input.addEventListener('input', paintBtn);
  const saved = tidy(store.get('fogline-name') || '');
  if (saved) { input.value = saved; current = saved; showName(saved); }
  document.getElementById('namebox').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = tidy(input.value);
    const r = input.getBoundingClientRect();
    if (!name && current) {
      current = '';
      try { localStorage.removeItem('fogline-name'); } catch (err) {}
      showName('');
      paintBtn();
      sound.play('pop', { x: r.left });
      note('Name cleared. Type a new one whenever you like.', [1120, 150]);
      return;
    }
    if (!name) {
      input.focus();
      input.animate?.([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 260 });
      sound.play('pop', { x: r.left });
      return;
    }
    store.set('fogline-name', name);
    current = name; input.value = name; paintBtn();
    showName(name);
    if (!lit) setLamp(true, r.right); else sound.play('chime', { x: r.right });
    discover('lever', false);
    note(`<b>${esc(name)}</b> is lit. Now you're the one light on the shore that everyone in the fog can see.`, [1120, 150]);
  });

  /* ---------- the thirteen parts ---------- */
  const owlLines = [
    "Hoo. I'm the Keeper. I mind the light, and I'll show you around.",
    'Try the lever by the lens. Go on.',
    "Wipe the fog with your cursor. It's very satisfying.",
    "I'm watching the water. Someone's always out there looking for a place to land.",
    "Still here. Owls don't blink much. Well, a bit.",
  ];
  let owlI = 0, gust = 0;
  const perch = window.KeeperPerch?.('lighthouse', scene.querySelector('.scene-img'));
  // the clock on the wall keeps the visitor's own time
  const timeNow = () => new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(new Date()).toLowerCase().replace(/\s/g, ' ');
  const [handH, handM, handS] = ['clockH', 'clockM', 'clockS'].map((id) => document.getElementById(id));
  const setClock = () => {
    const d = new Date(), s = d.getSeconds(), m = d.getMinutes() + s / 60, h = d.getHours() % 12 + m / 60;
    handH.setAttribute('transform', `rotate(${(h * 30).toFixed(1)})`); handM.setAttribute('transform', `rotate(${(m * 6).toFixed(1)})`);
    if (reduced) handS.style.display = 'none'; else handS.setAttribute('transform', `rotate(${s * 6})`);
  };
  if (handH && handM && handS) {
    setClock();
    // on the second, while the lighthouse is on screen and the camera isn't moving
    (function tock() { setTimeout(() => { if (!document.hidden && visible && !hero.classList.contains('diving')) setClock(); tock(); }, 1005 - Date.now() % 1000); })();
  }
  const P = [
    { id: 'lever', label: 'Lamp lever', b: [1172, 262, 96, 104], act: (x) => { setLamp(!lit, x); return lit ? "Lamp's on. In a foggy town, the one lit window is the one people walk toward. That's what a landing page is for." : "Lamp's off. Now it's a nice building that nobody can find. Most websites live here."; } },
    { id: 'lens', label: 'The lens', b: [1108, 160, 180, 100], act: (x) => { sound.play(lit ? 'chime' : 'tick', { x }); return lit ? 'One small flame, seen twenty miles out. A small business can be seen that far too.' : 'A glass lens with nothing lit behind it. Pull the lever and see what it can do.'; } },
    { id: 'bell', label: 'Bell', b: [1292, 160, 70, 92], act: (x) => { sound.play('bell', { x }); ripple(1328, 205, 46); return "Ding. That's what a new enquiry should sound like."; } },
    { id: 'horn', label: 'Foghorn', b: [1322, 242, 112, 146], act: (x) => { sound.play('foghorn', { x }); blast(); return 'BWOOOH. The horn clears the air for a moment, then the fog rolls back. A clear page keeps it clear.'; } },
    { id: 'vane', label: 'Weathervane', b: [1118, 6, 146, 96], act: (x) => { sound.play('whoosh', { x }); gust = 1; return "Wind's off the Sound tonight. We're local: Seattle, Bellevue, Redmond and Woodinville."; } },
    { id: 'owl', label: 'The Keeper', b: [962, 206, 106, 186], act: (x) => { sound.play('hoot', { x }); sound.play('ruffle', { x, gain: .4, delay: .1 }); blink(); perch?.ruffle(); return owlLines[owlI++ % owlLines.length]; } },
    { id: 'clock', label: 'Clock', b: [1198, 406, 100, 112], act: (x) => { sound.play('tick', { x }); return `It’s ${timeNow()} where you are. Write to us now and you’ll hear back within a day.`; } },
    { id: 'book', label: 'Logbook', b: [1186, 532, 116, 82], act: (x) => { sound.play('page', { x }); return 'The Keeper’s logbook: seven pages built so far, each for a business that wanted to be found. <a href="#cabinet">Open it →</a>'; }, ms: 8000 },
    { id: 'rope', label: 'Mooring rope', b: [1298, 482, 80, 142], act: (x) => { sound.play('creak', { x }); return 'Visitors tie up here. A good page gives them a reason to stay a while.'; } },
    { id: 'door', label: 'Door', b: [1038, 482, 104, 210], act: (x) => { sound.play('creak', { x, gain: .8 }); setTimeout(() => { if (!window.FogGlide?.('lens')) hero.nextElementSibling?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); }, 900); return 'Come on in.'; }, ms: 1600 },
    { id: 'window', label: 'Window', b: [966, 462, 62, 92], act: (x) => { const w = fx.querySelector('.fx-window'); const on = !w.classList.contains('on'); w.classList.toggle('on', on); sound.play('pop', { x }); return on ? "Someone's home. Warm light reads as “we're open” from a long way off." : 'Lights low again.'; } },
    { id: 'walllamp', label: 'Porch lamp', b: [1058, 398, 76, 74], act: (x) => { const w = fx.querySelector('.fx-wall'); const on = !w.classList.contains('on'); w.classList.toggle('on', on); sound.play('pop', { x }); return 'Little things, done well. People notice, even when they couldn’t tell you why.'; } },
    { id: 'boat', label: 'Rowboat', b: [598, 786, 320, 122], act: (x, ix, iy) => { sound.play('water', { x }); ripple(ix, iy, 70); return 'Every visitor arrives like this: a small boat in the fog, deciding where to land.'; } },
    { id: 'town', label: 'The town', side: 'right', b: [436, 470, 418, 172], act: (x) => { fx.querySelector('.fx-town').classList.add('on'); sound.play('chime', { x, gain: .4 }); return 'Every shop over there has a website. Can you name one? Neither can their customers.'; } },
  ];
  const found = new Set();
  const total = P.length;
  const renderFound = () => {
    foundEl.textContent = found.size === total ? `Found all ${total}. You'll remember this one.` : `Found ${found.size} of ${total}`;
    foundEl.classList.toggle('all', found.size === total);
  };
  const discover = (id, celebrate = true) => {
    if (found.has(id)) return;
    found.add(id);
    hits.querySelector(`[data-id="${id}"]`)?.classList.add('found');
    renderFound();
    if (found.size === total && celebrate) setTimeout(() => sound.play('chime', { gain: .8 }), 500);
  };
  let nudged = false;
  P.forEach((p, i) => {
    const [x, y, w, h] = p.b;
    const b = document.createElement('button');
    b.type = 'button'; b.className = p.side === 'right' ? 'hit hit-r' : 'hit'; b.dataset.id = p.id;
    b.setAttribute('aria-label', p.label);
    b.style.cssText = `left:${x / IW * 100}%;top:${y / IH * 100}%;width:${w / IW * 100}%;height:${h / IH * 100}%;--d:${(i * .37 % 5).toFixed(2)}s`;
    b.addEventListener('click', (e) => {
      const r = b.getBoundingClientRect();
      const cx = e.clientX || r.left + r.width / 2;
      // where in the picture the click landed
      const sr = scene.getBoundingClientRect();
      const ix = ((e.clientX || r.left + r.width / 2) - sr.left - box.x) / box.s;
      const iy = ((e.clientY || r.top + r.height / 2) - sr.top - box.y) / box.s;
      let text = p.act(cx, ix, iy);
      if (!sound.on && !nudged) { nudged = true; text += ' <span style="opacity:.6">(Turn the sound on, top right.)</span>'; }
      discover(p.id);
      note(text, [x + w / 2, y + h / 2], p.ms);
    });
    hits.append(b);
  });
  renderFound();

  /* ---------- sound switch ---------- */
  const SPK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/>';
  const paintSound = () => {
    soundBtn.innerHTML = SPK + (sound.on
      ? '<path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>'
      : '<path d="M16 9.5l5 5M21 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>');
    soundBtn.setAttribute('aria-label', sound.on ? 'Sound on. Turn sound off' : 'Sound off. Turn sound on');
    soundBtn.title = sound.on ? 'Sound on' : 'Sound off';
    soundBtn.setAttribute('aria-pressed', String(sound.on));
  };
  soundBtn.addEventListener('click', () => { sound.set(!sound.on); paintSound(); if (sound.on) sound.play('chime', { gain: .5 }); });
  paintSound();

  /* ---------- the Keeper's eyes follow you ---------- */
  const eyes = [...fx.querySelectorAll('.eye')].map((g) => ({ g, cx: +g.dataset.cx, cy: +g.dataset.cy, pupil: g.querySelector('.pupil'), glint: g.querySelector('.glint') }));
  let look = { x: 700, y: 500 }, lookNow = { x: 700, y: 500 };
  const head = fx.querySelector('.owl-head');
  const blink = () => eyes.forEach(({ g }) => { g.classList.remove('blink'); void g.getBBox(); g.classList.add('blink'); });
  if (!reduced) (function blinker() { setTimeout(() => { blink(); blinker(); }, 2600 + Math.random() * 4200); })();

  /* ---------- ripples on the water ---------- */
  const ripples = fx.querySelector('.fx-ripples');
  const ripple = (x, y, r) => {
    for (let i = 0; i < 3; i++) {
      const e = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
      e.setAttribute('class', 'ripple'); e.setAttribute('cx', x); e.setAttribute('cy', y); e.setAttribute('rx', r); e.setAttribute('ry', r * .32);
      e.style.animationDelay = i * .22 + 's';
      ripples.append(e); setTimeout(() => e.remove(), 2600);
    }
  };

  /* ---------- fog ---------- */
  const ctx = canvas.getContext('2d');
  const mask = document.createElement('canvas'), mctx = mask.getContext('2d');
  let res = innerWidth < 760 ? .45 : .5, W = 0, H = 0;
  const size = () => {
    measure();
    W = Math.max(2, Math.round(sw * res)); H = Math.max(2, Math.round(sh * res));
    canvas.width = mask.width = W; canvas.height = mask.height = H;
  };
  // a few soft puffs, made once and reused
  const puff = (seed) => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    let s = seed * 9301 + 49297; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 14; i++) {
      const x = 60 + rnd() * 136, y = 80 + rnd() * 96, r = 40 + rnd() * 70;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, 'rgba(178,194,206,.2)'); gr.addColorStop(1, 'rgba(178,194,206,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    return c;
  };
  const sprites = [1, 2, 3, 4].map(puff);
  // puffs live in picture coordinates: thick on the water, thin in the sky
  const puffs = Array.from({ length: 34 }, (_, i) => {
    const band = i < 22 ? 0 : 1;
    return {
      x: Math.random() * 2000 - 230,
      y: band ? 380 + Math.random() * 260 : 640 + Math.random() * 380,
      w: band ? 420 + Math.random() * 420 : 420 + Math.random() * 520,
      a: band ? .25 + Math.random() * .3 : .45 + Math.random() * .45,
      v: (band ? 5 : 8) + Math.random() * 10,
      sp: sprites[i % 4],
    };
  });

  // the visitor's wipes, which slowly fill back in
  let pointer = null;
  const wipe = (x, y, r, a = .5) => {
    const g = mctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    mctx.fillStyle = g; mctx.beginPath(); mctx.arc(x, y, r, 0, 7); mctx.fill();
  };
  let horn = 0;
  const blast = () => { horn = performance.now(); };
  const onMove = (e) => {
    const r = scene.getBoundingClientRect();
    pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
    look = { x: (pointer.x - box.x) / box.s, y: (pointer.y - box.y) / box.s };
    if (reduced) { wipe(pointer.x * res, pointer.y * res, 80 * res, .7); draw(0, performance.now()); }
  };
  hero.addEventListener('pointermove', onMove, { passive: true });
  hero.addEventListener('pointerdown', onMove, { passive: true });

  let lastP = null;
  const draw = (dt, now) => {
    ctx.clearRect(0, 0, W, H);
    const s = box.s * res, ox = box.x * res, oy = box.y * res;
    // drift
    const speed = 1 + gust * 7; gust = Math.max(0, gust - dt * .45);
    for (const p of puffs) {
      p.x -= p.v * speed * dt;
      if (p.x + p.w < -200) p.x = IW + 100 + Math.random() * 300;
      ctx.globalAlpha = p.a;
      ctx.drawImage(p.sp, ox + p.x * s, oy + (p.y - p.w * .35) * s, p.w * s, p.w * .7 * s);
    }
    ctx.globalAlpha = 1;
    // wiping: a soft trail behind the cursor
    if (pointer) {
      const px = pointer.x * res, py = pointer.y * res;
      if (lastP) {
        const d = Math.hypot(px - lastP.x, py - lastP.y), n = Math.min(12, Math.ceil(d / 8));
        for (let i = 1; i <= n; i++) wipe(lastP.x + (px - lastP.x) * i / n, lastP.y + (py - lastP.y) * i / n, 70 * res, .16);
      }
      lastP = { x: px, y: py };
    }
    // the foghorn pushes a wave of clear air across the water
    if (horn) {
      const t = (now - horn) / 1400;
      if (t > 1) horn = 0;
      else for (let i = 0; i < 3; i++) wipe(ox + (1380 - t * 1500 - i * 60) * s, oy + (330 + t * 260) * s, (260 + t * 200) * s, .22);
    }
    // the fog creeps back
    mctx.globalCompositeOperation = 'destination-out';
    mctx.fillStyle = `rgba(0,0,0,${Math.min(.05, dt * .22)})`; mctx.fillRect(0, 0, W, H);
    mctx.globalCompositeOperation = 'source-over';
    ctx.globalCompositeOperation = 'destination-out'; ctx.drawImage(mask, 0, 0); ctx.globalCompositeOperation = 'source-over';
    // the beam: a lighthouse turning, seen from the side
    if (reduced) glow = lit ? 1 : 0; else if (now >= glowAt) glow += ((lit ? 1 : 0) - glow) * Math.min(1, dt * 5);
    if (glow > .01) {
      ctx.globalAlpha = glow;
      const th = reduced ? 3.6 : now / 1000 * (Math.PI * 2 / 9);
      const cx = ox + 1197 * s, cy = oy + 262 * s;
      const dir = Math.cos(th), face = Math.max(0, Math.sin(th));
      const L = W * 1.25 * Math.abs(dir) + 1, spread = (40 + 220 * face * face) * s * Math.min(1, Math.abs(dir) * 2.5);
      ctx.globalCompositeOperation = 'lighter';
      const ex = cx + dir * L, ey = cy + 30 * s * Math.abs(dir);
      const g = ctx.createLinearGradient(cx, cy, ex, ey);
      const a = .22 + .3 * face;
      g.addColorStop(0, `rgba(255,214,160,${a})`); g.addColorStop(.6, `rgba(255,200,140,${a * .35})`); g.addColorStop(1, 'rgba(255,200,140,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(cx, cy - 10 * s); ctx.lineTo(ex, ey - spread); ctx.lineTo(ex, ey + spread); ctx.lineTo(cx, cy + 10 * s); ctx.closePath(); ctx.fill();
      const fr = (90 + 380 * Math.pow(face, 6)) * s;
      const fg = ctx.createRadialGradient(cx, cy, 0, cx, cy, fr);
      fg.addColorStop(0, `rgba(255,230,190,${.35 + .5 * Math.pow(face, 6)})`); fg.addColorStop(1, 'rgba(255,200,140,0)');
      ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(cx, cy, fr, 0, 7); ctx.fill();
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    }
    // eyes: ease toward where you are
    lookNow.x += (look.x - lookNow.x) * Math.min(1, dt * 6); lookNow.y += (look.y - lookNow.y) * Math.min(1, dt * 6);
    for (const e of eyes) {
      const dx = lookNow.x - e.cx, dy = lookNow.y - e.cy, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 300) * 1.3;
      e.pupil.setAttribute('cx', (e.cx + dx / d * k).toFixed(2)); e.pupil.setAttribute('cy', (e.cy + dy / d * k * .8).toFixed(2));
    }
    // and the whole head turns a little toward you, pivoting at the neck
    if (head) {
      const hx = Math.max(-1, Math.min(1, (lookNow.x - 1024) / 520)), hy = Math.max(-1, Math.min(1, (lookNow.y - 250) / 520));
      head.setAttribute('transform', `translate(${(hx * 1.6).toFixed(2)} ${(hy * .9).toFixed(2)}) rotate(${(hx * 6 + hy * hx * -1.5).toFixed(2)} 1019 286)`);
    }
  };

  let raf = 0, last = 0, visible = true;
  const frame = (now) => {
    raf = 0;
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    draw(dt, now);
    if (visible && !reduced) raf = requestAnimationFrame(frame);
  };
  const start = () => { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } };
  size();
  new ResizeObserver(() => { size(); if (reduced) draw(0, 0); }).observe(scene);
  // the header's width settles once its fonts load; re-check the weathervane then
  if (document.fonts) document.fonts.ready.then(() => { size(); if (reduced) draw(0, 0); });
  let covered = false; // true once the dive's gold light has covered the scene: nothing there to draw
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting && !covered;
    sound.ambience(visible ? 1 : .15);
    if (visible) start();
  }).observe(hero);
  if (store.get('fogline-lamp') === 'on' || saved) {
    // still lit from last time: the lever is already over
    lit = true; glow = 1; scene.classList.add('still-lever', 'lit'); setTimeout(() => scene.classList.remove('still-lever'), 100);
  }
  if (reduced) { draw(0, 0); scene.querySelector('.scene-img').addEventListener('load', () => { size(); draw(0, 0); }); }
  else start();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && visible && !reduced) start(); });

  /* ---------- the dive: on wide screens the live scene itself flies into the lamp ----------
     The words lift away, the fog rushes past faster than the rock (it is nearer the camera),
     the edges darken, and the lamp is drawn to the middle as the camera closes in on it. */
  const lens = document.querySelector('.pass-lens');
  const inner = hero.querySelector('.hero-inner'), foot = hero.querySelector('.hero-foot'), fogEl = document.getElementById('fog');
  const vig = document.createElement('div'); vig.className = 'dive-vig'; vig.setAttribute('aria-hidden', 'true'); hero.append(vig);
  // the lamp's glow while the camera moves: a layer of its own, so the painting underneath isn't redrawn on every frame
  const ember = document.createElement('div'); ember.className = 'dive-glow'; ember.setAttribute('aria-hidden', 'true'); scene.querySelector('.scene-img').parentElement.append(ember);
  const wideQ = matchMedia('(min-width: 761px) and (min-aspect-ratio: 6/5)');
  const LX = 1197, LY = 262; // the lamp, in picture pixels
  if (lens && !reduced) lens.addEventListener('pass', (e) => {
    const q = wideQ.matches ? Math.min(1, e.detail / .2) : 0;
    const on = q > .002;
    const cover = e.detail > .213; // the night behind the beam is solid from .21 on (index.html)
    if (cover !== covered) {
      covered = cover;
      visible = !cover && hero.getBoundingClientRect().bottom > 0;
      sound.ambience(visible ? 1 : .15);
      if (visible) start();
    }
    // Under the light it isn't drawn, but it's made ready again, at its normal size, before the camera comes back out: drawn for the
    // first time at seven times its size, it would stutter
    const warm = cover && e.detail < .4;
    hero.style.visibility = cover && !warm ? 'hidden' : '';
    hero.classList.toggle('diving', on);
    if (cover && on) { scene.style.transform = 'translate3d(0,0,0) scale(1)'; fogEl.style.transform = 'scale(1)'; inner.style.opacity = foot.style.opacity = 0; vig.style.opacity = 1; bubble.hidden = true; return; }
    if (!on) {
      scene.style.transform = fogEl.style.transform = inner.style.opacity = inner.style.transform = foot.style.opacity = '';
      vig.style.opacity = 0;
      return;
    }
    bubble.hidden = true;
    const ox = box.x + LX * box.s, oy = box.y + LY * box.s;
    const vw = hero.clientWidth, vh = hero.clientHeight;
    const f = q * q * (3 - 2 * q);
    const z = Math.exp(Math.log(7) * Math.pow(q, 1.6));
    scene.style.transformOrigin = fogEl.style.transformOrigin = `${ox}px ${oy}px`;
    scene.style.transform = `translate3d(${((vw / 2 - ox) * f).toFixed(1)}px,${((vh * .46 - oy) * f).toFixed(1)}px,0) scale(${z.toFixed(4)})`;
    fogEl.style.transform = `scale(${(1 + 1.4 * q * q).toFixed(4)})`;
    const t = Math.min(1, q / .35);
    inner.style.opacity = foot.style.opacity = (1 - t).toFixed(3);
    inner.style.transform = `translateY(${(-70 * t).toFixed(1)}px) scale(${(1 + .06 * t).toFixed(4)})`;
    vig.style.opacity = Math.min(1, q * 1.4).toFixed(3);
    // the lamp warms as the camera nears it, and cools the same way going back, so nothing changes once you've landed
    ember.style.opacity = (lit ? .95 : Math.min(1, q * 2.2)).toFixed(3);
    ember.style.transform = `scale(${(1 + q * 1.6).toFixed(3)})`;
  });
})();
