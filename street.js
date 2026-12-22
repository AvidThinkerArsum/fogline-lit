/* Scene 3: Main Street.
   Six identical grey shops that all say "Welcome to our website". In the middle, Wren Coffee, an example
   café, starts just as grey. Scrolling fixes it in five steps, each one of the five things we change on a
   page; scrolling back undoes them. Then the camera walks in through its door. */
(() => {
  const section = document.getElementById('street');
  const stage = document.getElementById('streetStage');
  if (!section || !stage || !window.Fog) return;
  const boxEl = document.getElementById('streetBox');
  const hits = document.getElementById('streetHits');
  const bubble = document.getElementById('streetBubble');
  // notes sit above the headline and the step panel, not underneath them (the stage fills the pin, so positions hold)
  section.querySelector('.street-pin').append(bubble);
  const shutterWell = stage.querySelector('.shutter-well');
  const sound = window.FogSound || { play() {} };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'off';
  const IW = 1536, IH = 1024;
  const pct = (x, y, w, h) => `left:${x / IW * 100}%;top:${y / IH * 100}%;width:${w / IW * 100}%;height:${h / IH * 100}%`;

  const fog = Fog(stage, {
    box: boxEl, before: hits, brush: 64, regrow: .12,
    bands: [
      { n: 18, y: [790, 1020], w: [420, 900], a: [.45, .85], v: [6, 14] },
      { n: 12, y: [460, 760], w: [380, 760], a: [.18, .42], v: [4, 11] },
      { n: 6, y: [220, 420], w: [380, 700], a: [.2, .4], v: [3, 8] },
    ],
  });

  /* ---------- arrival: thick fog, then the evening sun slowly burns it back ----------
     A veil fixed to the screen thickens over the end of the beam's pass (.88 → .92). From there the street
     is pinned to the screen (position: fixed, so the browser itself holds it and it can't shake), even while
     the page is still scrolling it into place. At .95 the fog starts to lift: the veil over ~5 s, the drifting
     fog over ~6.5 s. Scrolling back up out of the street, the fog rolls slowly in with the scroll (~.995 → .935). */
  const lens = document.querySelector('.pass-lens');
  const veil = document.querySelector('.arrival-veil');
  const pin = section.querySelector('.street-pin');
  const THICK = 2.2, CLEAR = .22, ARRIVE = .95;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  let weather = 'thick', timers = [];
  // the rain sound: on from the moment the fog starts to lift, until you're through the door
  let rainOn = false, streetP = 0, streetSeen = false;
  const rainSync = () => {
    const v = streetSeen && weather !== 'thick' && streetP < .9;
    if (v !== rainOn) { rainOn = v; sound.rain?.(v ? 1 : 0); }
  };
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const setVeil = (o) => { veil.style.opacity = o.toFixed(3); veil.style.visibility = o > 0 ? 'visible' : 'hidden'; };
  const stopLift = () => { timers.forEach(clearTimeout); timers = []; veil.classList.remove('lift'); };
  const thicken = () => {
    weather = 'thick'; stopLift();
    fog.density(THICK, 0);
    section.classList.remove('clearing', 'cleared');
    rainSync();
  };
  const clearUp = (now) => {
    weather = 'clearing';
    veil.classList.toggle('lift', !now);
    setVeil(0); if (!now) veil.style.visibility = 'visible';
    section.classList.add('clearing');
    fog.density(CLEAR, now ? 0 : 6.5);
    rainSync();
    if (now) { weather = 'clear'; section.classList.add('cleared'); return; }
    sound.play('whoosh', { gain: .25, delay: .4 });
    later(() => section.classList.add('cleared'), 3400);   // the headline, once the street is mostly clear
    later(() => { weather = 'clear'; veil.classList.remove('lift'); setVeil(0); }, 5200);
  };
  if (reduced || !lens || !veil) { fog.density(CLEAR, 0); section.classList.add('clearing', 'cleared'); weather = 'clear'; }
  else {
    let raf = 0, first = true, peak = 0;
    const check = () => {
      raf = 0;
      const lr = lens.getBoundingClientRect(), p = clamp01(-lr.top / ((lens.offsetHeight - innerHeight) || 1));
      const sr = section.getBoundingClientRect();
      // pinned to the screen from the moment it's behind the fog until its own scene is nearly done
      // (switching between fixed and sticky only where both put it at the top, so there's no jump)
      pin.classList.toggle('held', sr.top < innerHeight && sr.bottom > innerHeight + 60);
      if (weather === 'thick') {
        if (p >= ARRIVE) { peak = p; clearUp(first || sr.bottom < innerHeight * .5); } // at once if the page opened further down
        else setVeil(clamp01((p - .88) / .04));
      } else {
        if (weather !== 'returning') peak = Math.max(peak, p);
        // back up out of the street (a real move, not a trackpad bounce): the fog rolls in with the scroll,
        // from wherever you turned round, and the street stays where it is
        if (weather === 'returning' || (sr.top > 0 && p < peak - .006)) {
          if (weather !== 'returning') { weather = 'returning'; stopLift(); veil.classList.add('back'); peak = Math.min(peak, .995); }
          const o = clamp01((peak - p) / .06);
          setVeil(o);
          if (o >= 1) { thicken(); veil.classList.remove('back'); ask(); } // and look again: a jump straight to the top sends no more scrolls to clear the fog with
          else if (o <= 0) { weather = 'clear'; peak = p; veil.classList.remove('back'); }
        }
      }
      first = false;
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(check); };
    thicken();
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    check();
  }

  // scale for type that lives on the picture (1 = the picture at its own size)
  // and --sky: how far down the screen the rooftops start, so the words above can size themselves to stay in the sky
  new ResizeObserver(() => {
    const s = (boxEl.clientWidth / IW).toFixed(4);
    boxEl.style.setProperty('--s', s); hits.style.setProperty('--s', s);
    section.style.setProperty('--sky', Math.round(boxEl.offsetTop + 400 * s) + 'px');
  }).observe(boxEl);

  /* ---------- notes ---------- */
  let timer = 0;
  const note = (html, ix, iy, ms = 3000) => {
    bubble.querySelector('p').innerHTML = html;
    bubble.hidden = false;
    bubble.style.animation = 'none'; void bubble.offsetWidth; bubble.style.animation = '';
    const pt = fog.at(ix, iy), sw = stage.clientWidth, bw = Math.min(bubble.offsetWidth, sw - 24);
    const left = pt.x > sw * .5;
    bubble.style.left = Math.max(12, Math.min(sw - bw - 12, left ? pt.x - bw - 16 : pt.x + 16)) + 'px';
    bubble.style.top = Math.max(12, Math.min(stage.clientHeight - bubble.offsetHeight - 12, pt.y - bubble.offsetHeight / 2)) + 'px';
    bubble.style.setProperty('--ox', left ? '100%' : '0%');
    clearTimeout(timer); timer = setTimeout(() => { bubble.hidden = true; }, ms);
  };

  /* ---------- six grey shops, one website between them ---------- */
  const shops = [[20, 195], [220, 190], [418, 187], [935, 195], [1135, 195], [1335, 190]];
  const signs = [[42, 156], [240, 158], [436, 156], [955, 157], [1157, 155], [1352, 156]];
  const lines = [
    'Welcome to our website. We are passionate about quality.',
    'Click here to learn more. (There is no more.)',
    'Est. 2014. Under construction since 2014.',
    'Your satisfaction is our top priority. So is everyone else’s, apparently.',
    'We offer solutions. For what, it doesn’t say.',
    'Hero image: two people shaking hands. A stock photo, obviously.',
    'Same template as next door. And the door after that.',
  ];
  let li = 0, knocks = 0;
  const signEls = signs.map(([x, w]) => {
    const p = document.createElement('p'); p.className = 'sign'; p.innerHTML = '<span data-t="Welcome to">Welcome to</span><span data-t="our website">our website</span>';
    // the text sits inside the plaque's inner panel, not on its frame
    p.setAttribute('aria-hidden', 'true'); p.style.cssText = pct(x + 6, 580, w - 12, 24); boxEl.append(p); return p;
  });
  // the lamppost stands in front of the third shop's sign: a piece of the picture laid back over it
  const lampFront = document.createElement('div');
  lampFront.className = 'lamp-front'; lampFront.setAttribute('aria-hidden', 'true');
  lampFront.style.cssText = pct(476, 566, 70, 48); boxEl.append(lampFront);
  shops.forEach(([x, w], i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'shop-hit'; b.style.cssText = pct(x, 330, w, 480);
    b.setAttribute('aria-label', `Grey shop ${i + 1}: "Welcome to our website"`);
    b.addEventListener('click', (e) => {
      sound.play('clunk', { x: e.clientX, gain: .35 });
      signEls[i].classList.remove('knock'); void signEls[i].offsetWidth; signEls[i].classList.add('knock');
      knocks++;
      const extra = knocks === 3 ? ' <span style="opacity:.6">(They’re all like this.)</span>' : '';
      note(lines[li++ % lines.length] + extra, x + w / 2, 590);
    });
    hits.append(b);
  });

  /* ---------- Wren Coffee: the pieces the five steps change ---------- */
  const make = (cls, box, html = '') => {
    const el = document.createElement('div'); el.className = cls; el.setAttribute('aria-hidden', 'true');
    el.style.cssText = pct(...box); el.innerHTML = html; boxEl.append(el); return el;
  };
  // before: the shop's own picture with the colour drained out of it, as grey as its neighbours
  make('wren-grey', [600, 320, 345, 490]);
  // 1 · the sign: "Welcome to our website" becomes the name and what it does
  const sign = make('wren-sign', [705, 564, 135, 50],
    '<p class="ws-old"><span>Welcome to</span><span>our website</span></p><p class="ws-new"><b>Wren Coffee</b><small>roasted here, daily</small></p>');
  // 3 + 4 · the chalkboard on the cobbles: prices, then a customer's words
  const board = make('wren-board', [540, 724, 134, 201],
    '<img src="art/street-board.webp" alt="" loading="lazy"><div class="wb-slate">' +
    '<p class="wb-prices"><b>Today</b><span>Latte <i></i> $5</span><span>Pour-over <i></i> $6</span><span>Beans <i></i> $18</span></p>' +
    '<p class="wb-proof"><b>★★★★★</b>“Best pour-over on the Eastside.”<small>Mara</small></p></div>');
  // 5 · the door: lit, with one clear thing to do
  const door = make('wren-door', [812, 620, 88, 190], '<span class="wd-order">Order ahead →</span>');

  // the way in: the door itself, cut out so it can swing open (hinged on the right, outward, like a real shop door),
  // with the lit room behind it and its light spilling onto the cobbles
  const entry = make('wren-entry', [820, 622, 74, 184],
    '<div class="we-inside"></div><div class="we-leaf"></div>');
  const spill = make('wren-spill', [760, 790, 200, 90]);
  const leaf = entry.querySelector('.we-leaf'), inside = entry.querySelector('.we-inside');

  const animateTo = (to, done) => {
    const from = +(shutterWell.style.getPropertyValue('--lift') || 0);
    if (reduced) { shutterWell.style.setProperty('--lift', to); done?.(); return; }
    const t0 = performance.now(), dur = 420 + Math.abs(to - from) * 600;
    const tick = (now) => {
      const t = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - t, 3);
      shutterWell.style.setProperty('--lift', (from + (to - from) * e).toFixed(3));
      if (t < 1) requestAnimationFrame(tick); else done?.();
    };
    requestAnimationFrame(tick);
  };

  /* ---------- the rain: it's been raining all evening ---------- */
  if (!reduced) {
    const cv = document.createElement('canvas');
    cv.className = 'street-rain'; cv.setAttribute('aria-hidden', 'true');
    section.querySelector('.street-pin').insertBefore(cv, section.querySelector('.street-ray'));
    const cx = cv.getContext('2d');
    let W = 0, H = 0, drops = [], running = false, last = 0;
    const size = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drops = Array.from({ length: Math.round(W * H / 5200) }, () => {
        const near = Math.random(); // nearer drops are longer, faster and brighter
        return { x: Math.random() * W, y: Math.random() * H, l: 10 + near * 22, v: 700 + near * 700, a: .13 + near * .3, w: .7 + near * .9, near, g: ground(near) };
      });
    };
    // where on the pavement a drop lands, in picture rows: nearer drops land nearer to us (lower down)
    const ground = (near) => 824 + Math.pow(near, .8) * 112 + (Math.random() - .5) * 12;
    const splashes = [];
    const splash = (x, y, near) => {
      if (splashes.length > 420) return;
      const k = .55 + near * .9;
      splashes.push({ x, y, t: 0, k, a: .38 + near * .4,
        bits: Array.from({ length: Math.random() < .6 ? 2 : 3 }, () => ({ vx: (Math.random() - .5) * 70 * k, vy: -(40 + Math.random() * 70) * k })) });
    };
    const SLANT = .16; // the wind leans it a little
    const frame = (t) => {
      if (!running) return;
      const dt = Math.min(.05, (t - (last || t)) / 1000); last = t;
      cx.clearRect(0, 0, W, H);
      cx.lineCap = 'round';
      // the pavement on screen, following the picture (and the camera when it walks in)
      const br = boxEl.getBoundingClientRect(), cr = cv.getBoundingClientRect();
      const gy = (row) => br.top - cr.top + row / IH * br.height;
      for (const d of drops) {
        d.y += d.v * dt; d.x += d.v * SLANT * dt;
        const land = gy(d.g);
        if (d.y >= land && land < H + 20) { splash(d.x, land, d.near); d.y = -Math.random() * 60; d.x = Math.random() * (W + 200) - 200; d.g = ground(d.near); continue; }
        if (d.y - d.l > H) { d.y = -Math.random() * 60; d.x = Math.random() * (W + 200) - 200; d.g = ground(d.near); }
        cx.strokeStyle = `rgba(206, 220, 232, ${d.a})`; cx.lineWidth = d.w;
        cx.beginPath(); cx.moveTo(d.x, d.y); cx.lineTo(d.x - d.l * SLANT, d.y - d.l); cx.stroke();
      }
      // splashes: a flat ring that spreads and fades, and two or three droplets kicked up
      for (let i = splashes.length - 1; i >= 0; i--) {
        const sp = splashes[i]; sp.t += dt;
        const u = sp.t / .32;
        if (u >= 1) { splashes.splice(i, 1); continue; }
        const fade = sp.a * (1 - u);
        cx.strokeStyle = `rgba(214, 226, 236, ${fade})`; cx.lineWidth = 1;
        cx.beginPath(); cx.ellipse(sp.x, sp.y, (2.5 + u * 11) * sp.k, (.8 + u * 2.8) * sp.k, 0, 0, Math.PI * 2); cx.stroke();
        cx.fillStyle = `rgba(222, 232, 240, ${fade * 1.3})`;
        for (const b of sp.bits) {
          const t = sp.t, bx = sp.x + b.vx * t, by = sp.y + b.vy * t + 420 * t * t;
          if (by <= sp.y + 1) { cx.beginPath(); cx.arc(bx, by, .8 + sp.k * .45, 0, Math.PI * 2); cx.fill(); }
        }
      }
      requestAnimationFrame(frame);
    };
    new ResizeObserver(size).observe(cv);
    new IntersectionObserver(([e]) => {
      const was = running; running = e.isIntersecting;
      if (running && !was) { last = 0; requestAnimationFrame(frame); }
    }).observe(section);
  }

  /* ---------- the five steps, one per stretch of scroll ---------- */
  const STEPS = [.07, .14, .21, .28, .35];
  const items = [...document.querySelectorAll('#fixSteps li')];
  const count = document.getElementById('fixCount');
  const now = document.getElementById('fixNow');
  const flash = (el) => { el.classList.remove('hl'); void el.offsetWidth; el.classList.add('hl'); };
  // the Keeper, up on the roof, turns to watch each thing being fixed
  const owl = window.KeeperPerch?.('street', stage.querySelector('.stage-img'));
  const FIXED = [[772, 585], [726, 714], [607, 790], [607, 850], [857, 716]];
  let step = -1;
  const setStep = (n) => {
    if (n === step) return;
    const prev = step; step = n;
    section.dataset.step = n;
    count.textContent = `${n} / 5`;
    items.forEach((li, i) => { li.classList.toggle('done', i < n); li.classList.toggle('now', i === n - 1); });
    // the step you're on, written out under the dots
    now.innerHTML = n ? items[n - 1].querySelector('button').innerHTML : '<b>Scroll to fix it.</b><span>Five changes, one at a time.</span>';
    // 2 · the shutter goes up on the real place, lit from inside (and down again going back)
    if (n >= 2 && prev < 2) {
      section.classList.add('open'); shutterWell.classList.add('moving');
      animateTo(1, () => shutterWell.classList.remove('moving'));
      if (prev >= 0) { const c = fog.at(770, 600); fog.wipe(c.x, c.y, 260 * (boxEl.clientWidth / IW), .9); }
    } else if (n < 2 && prev >= 2) {
      section.classList.remove('open'); animateTo(0);
    }
    if (prev < 0 || n < prev) return; // first paint or going back: no fanfare
    bubble.hidden = true;
    const fx = [
      () => { flash(sign); sound.play('page', { gain: .7 }); },
      () => { sound.play('clunk', { gain: .8 }); sound.play('chime', { delay: .25, gain: .6 }); },
      () => { flash(board); sound.play('tick', { gain: .4 }); },
      () => { flash(board); sound.play('tick', { gain: .4 }); },
      () => { flash(door); sound.play('bell', { gain: .45 }); },
    ];
    for (let k = prev; k < n; k++) fx[k]?.();
    if (n) owl?.look(...FIXED[n - 1], 2200);
  };
  // a caption takes you to its step
  items.forEach((li, i) => li.querySelector('button').addEventListener('click', () => {
    const run = section.offsetHeight - innerHeight;
    scrollTo({ top: section.getBoundingClientRect().top + scrollY + run * (STEPS[i] + .025), behavior: 'smooth' });
  }));

  /* ---------- the parts you can click ---------- */
  const extra = [
    { b: [705, 552, 135, 66], label: 'Wren Coffee’s sign', snd: 'page', say: () => step >= 1 ? 'The name, and what it does. You know it’s a café before you’ve read a word of it.' : '“Welcome to our website.” Just like the six next door.' },
    { b: [650, 626, 152, 176], label: 'The shop window', snd: 'tick', say: () => step >= 2 ? 'The real place, lit from inside. Not two strangers shaking hands.' : 'Shutter down. From out here you can’t tell what they do.' },
    { b: [540, 724, 134, 201], label: 'The chalkboard', snd: 'tick', say: () => step >= 4 ? 'Prices you don’t have to ask for, and a customer saying it for them.' : step >= 3 ? 'Prices, out in the open.' : 'Nothing here yet. Keep scrolling.' },
    { b: [818, 626, 76, 178], label: 'Door', snd: 'creak', ms: 6500, say: () => step >= 5 ? 'One clear thing to do: order ahead. Keep scrolling and we’ll step inside, or <a href="#cabinet">skip to the work →</a>' : 'Nothing to do here yet. The door is the last thing we fix.' },
    { b: [722, 168, 92, 154], label: 'The Keeper', snd: 'hoot', say: () => step >= 5 ? 'Same building as before. Now you know what it is.' : 'Keep scrolling. I’ll fix it one thing at a time.' },
  ];
  extra.forEach((p) => {
    const [x, y, w, h] = p.b;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'shop-hit'; b.style.cssText = pct(x, y, w, h); b.setAttribute('aria-label', p.label);
    b.addEventListener('click', (e) => { sound.play(p.snd, { x: e.clientX }); if (p.label === 'The Keeper') owl?.look(...FIXED[Math.max(0, step - 1)], 1800); note(p.say(), x + w / 2, y + h / 2, p.ms); });
    hits.append(b);
  });

  /* ---------- scrolling on: five steps, then the door opens and the camera walks through it ---------- */
  const DOOR = [857, 716];
  const ease = (t) => t * t * (3 - 2 * t);
  let walked = -1, opened = false;
  if (reduced) setStep(5);
  else setStep(0);
  // light rain under the street while it's on screen and you're still outside
  new IntersectionObserver(([e]) => { streetSeen = e.isIntersecting; rainSync(); }).observe(section);
  section.addEventListener('pass', (e) => { streetP = e.detail; rainSync(); });
  section.addEventListener('pass', (e) => {
    const p = e.detail;
    setStep(STEPS.filter((t) => p >= t).length);
    // once the doorway has taken over, the street steps aside so the cabinet underneath shows through at the end
    stage.style.visibility = p > .93 ? 'hidden' : '';
    // ...and stops taking clicks, or its last frame would sit invisibly over the cabinet
    section.classList.toggle('passed', p > .93);
    // the door swings open (.58 → .68), with a creak and the shop bell the first time
    const o = ease(Math.min(1, Math.max(0, (p - .58) / .1)));
    leaf.style.transform = `rotateY(${(o * 78).toFixed(2)}deg)`;
    leaf.style.filter = `brightness(${(1 - o * .45).toFixed(3)})`;
    inside.style.opacity = spill.style.opacity = Math.min(1, o * 1.6).toFixed(3);
    section.classList.toggle('entering', o > 0);
    if (o > .05 && !opened) { opened = true; sound.play('creak', { gain: .7 }); sound.play('bell', { delay: .35, gain: .35 }); }
    else if (o === 0) opened = false;
    // then the camera walks to the doorway and through it (.64 → .9)
    const u = Math.min(1, Math.max(0, (p - .64) / (.9 - .64))), z = Math.pow(9, ease(u));
    if (Math.abs(z - walked) < .001) return;
    walked = z;
    if (z <= 1.0005) { stage.style.transform = ''; return; }
    bubble.hidden = true;
    const ox = boxEl.offsetLeft + DOOR[0] / IW * boxEl.offsetWidth, oy = boxEl.offsetTop + DOOR[1] / IH * boxEl.offsetHeight;
    stage.style.transformOrigin = `${ox}px ${oy}px`;
    stage.style.transform = `scale(${z.toFixed(4)})`;
  });
})();
