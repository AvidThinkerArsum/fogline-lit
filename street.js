/* Scene 2: Main Street.
   Six identical grey shops that all say "Welcome to our website", and yours in the middle.
   Pull its shutter up and the lights come on. */
(() => {
  const section = document.getElementById('street');
  const stage = document.getElementById('streetStage');
  if (!section || !stage || !window.Fog) return;
  const boxEl = document.getElementById('streetBox');
  const hits = document.getElementById('streetHits');
  const bubble = document.getElementById('streetBubble');
  const boardName = document.getElementById('boardName');
  const shutterWell = stage.querySelector('.shutter-well');
  const sound = window.FogSound || { play() {} };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'off';
  const IW = 1536, IH = 1024;
  const pct = (x, y, w, h) => `left:${x / IW * 100}%;top:${y / IH * 100}%;width:${w / IW * 100}%;height:${h / IH * 100}%`;
  const esc = (v) => v.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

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
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const setVeil = (o) => { veil.style.opacity = o.toFixed(3); veil.style.visibility = o > 0 ? 'visible' : 'hidden'; };
  const stopLift = () => { timers.forEach(clearTimeout); timers = []; veil.classList.remove('lift'); };
  const thicken = () => {
    weather = 'thick'; stopLift();
    fog.density(THICK, 0);
    section.classList.remove('clearing', 'cleared');
  };
  const clearUp = (now) => {
    weather = 'clearing';
    veil.classList.toggle('lift', !now);
    setVeil(0); if (!now) veil.style.visibility = 'visible';
    section.classList.add('clearing');
    fog.density(CLEAR, now ? 0 : 6.5);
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
          if (o >= 1) { thicken(); veil.classList.remove('back'); }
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

  /* ---------- the business name, from the lighthouse or written on the sign ---------- */
  let name = '';
  try { name = (localStorage.getItem('fogline-name') || '').trim(); } catch (e) {}
  const fit = () => {
    boardName.style.fontSize = '';
    const max = boardName.parentElement.clientWidth * .9;
    let fs = parseFloat(getComputedStyle(boardName).fontSize);
    while (boardName.scrollWidth > max && fs > 6) { fs -= .5; boardName.style.fontSize = fs + 'px'; }
  };
  const paintName = () => {
    boardName.textContent = name || 'Your shop';
    fit();
  };
  document.addEventListener('fogline-name', (e) => { name = e.detail || ''; paintName(); });

  // scale for type that lives on the picture (1 = the picture at its own size)
  new ResizeObserver(() => {
    const s = (boxEl.clientWidth / IW).toFixed(4);
    boxEl.style.setProperty('--s', s); hits.style.setProperty('--s', s); fit();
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

  /* ---------- your shop: the shutter ---------- */
  let open = false, lift = 0;
  const setLift = (v) => { lift = v; shutterWell.style.setProperty('--lift', v.toFixed(3)); };
  const shutterHit = document.createElement('button');
  shutterHit.type = 'button'; shutterHit.className = 'shop-hit shutter-hit';
  shutterHit.style.cssText = pct(650, 626, 152, 176);
  shutterHit.setAttribute('aria-label', 'Your shop’s shutter: pull it up');
  shutterHit.innerHTML = '<span class="shutter-hint">Drag up</span>';
  hits.append(shutterHit);

  const openShop = (quiet) => {
    if (open) return;
    open = true;
    section.classList.add('open');
    shutterWell.classList.remove('moving');
    sound.play('clunk', { gain: .8 }); sound.play('chime', { delay: .25, gain: .6 });
    const c = fog.at(770, 600);
    fog.wipe(c.x, c.y, 260 * (boxEl.clientWidth / IW), .9);
    const who = name ? `<b>${esc(name)}</b>` : 'Yours';
    const tip = name ? '' : ' <span style="opacity:.7">Tap the sign to put your name on it.</span>';
    if (!quiet) setTimeout(() => note(`There it is. ${who}: warm, specific, and impossible to mistake for the shop next door.${tip}`, 770, 520, tip ? 4600 : 3000), 500);
    shutterHit.setAttribute('aria-label', 'Your shop');
  };
  const animateTo = (to, done) => {
    if (reduced) { setLift(to); done?.(); return; }
    const from = lift, t0 = performance.now(), dur = 380 + Math.abs(to - from) * 500;
    const step = (now) => {
      const t = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - t, 3);
      setLift(from + (to - from) * e);
      if (t < 1) requestAnimationFrame(step); else done?.();
    };
    requestAnimationFrame(step);
  };
  // drag it up like a real roller shutter; a tap or a key press opens it too
  let drag = null, lastTick = 0;
  shutterHit.addEventListener('pointerdown', (e) => {
    if (open) return;
    drag = { y: e.clientY, from: lift, h: shutterHit.clientHeight * .72, moved: false };
    try { shutterHit.setPointerCapture(e.pointerId); } catch (err) {}
    shutterWell.classList.add('moving');
  });
  shutterHit.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const v = Math.max(0, Math.min(1, drag.from + (drag.y - e.clientY) / drag.h));
    if (Math.abs(v - drag.from) > .03) drag.moved = true;
    if (Math.abs(v - lastTick) > .1) { lastTick = v; sound.play('tick', { x: e.clientX, gain: .25 }); }
    setLift(v);
  });
  const release = (e) => {
    if (!drag) return;
    const moved = drag.moved; drag = null;
    if (!moved || lift > .3) animateTo(1, openShop);
    else animateTo(0, () => shutterWell.classList.remove('moving'));
    if (!moved) sound.play('tick', { x: e.clientX, gain: .3 });
  };
  shutterHit.addEventListener('pointerup', release);
  shutterHit.addEventListener('pointercancel', release);
  shutterHit.addEventListener('click', (e) => {
    if (e.detail === 0 && !open) animateTo(1, openShop); // keyboard
    else if (open) note(name ? `${esc(name)}, open for business. Lit from inside, the way a good page should be.` : 'Open for business. Tap the sign above the window to write your name on it.', 726, 640);
  });

  /* ---------- your sign: tap it and write your own name in chalk ---------- */
  const tidy = (v) => v.replace(/\s+/g, ' ').trim().slice(0, 28);
  const chalk = document.createElement('input');
  Object.assign(chalk, { type: 'text', className: 'board-input', maxLength: 28, placeholder: 'Your shop’s name', autocomplete: 'organization', enterKeyHint: 'done', spellcheck: false, hidden: true });
  chalk.setAttribute('aria-label', 'Your business name, for the sign');
  // centred on the board; it may grow wider than the board so a long name still fits while typing
  chalk.style.cssText = `left:${(705 + 67.5) / IW * 100}%;top:${560 / IH * 100}%;height:${52 / IH * 100}%`;
  hits.append(chalk);
  const editSign = () => {
    bubble.hidden = true;
    chalk.value = name; chalk.hidden = false;
    chalk.focus({ preventScroll: true }); chalk.select();
  };
  const saveSign = (keep = true) => {
    if (chalk.hidden) return;
    chalk.hidden = true; // (hiding it blurs it, which lands back here and stops at the line above)
    const v = tidy(chalk.value);
    if (!keep || v === name) return;
    // the lighthouse keeps the name and tells every scene; see scene.js
    document.dispatchEvent(new CustomEvent('fogline-name-set', { detail: v }));
    sound.play('chime', { gain: .5 });
    note(v ? `<b>${esc(v)}</b>, hand-lettered in chalk. It goes on every sign from here on.` : 'Sign wiped clean. Tap it to write a name.', 772, 586, 4200);
  };
  chalk.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); saveSign(); }
    else if (e.key === 'Escape') { e.preventDefault(); saveSign(false); }
  });
  chalk.addEventListener('blur', () => saveSign());

  /* ---------- the other things on your shop ---------- */
  const extra = [
    { b: [700, 552, 145, 66], label: 'Your sign: write your business name on it', edit: true, snd: 'page' },
    { b: [818, 626, 76, 178], label: 'Door', say: () => open ? 'Come in and see the work. Keep scrolling, or <a href="#cabinet">step inside →</a>' : 'Locked. Pull the shutter up first.', snd: 'creak', ms: 6500 },
    { b: [722, 168, 92, 154], label: 'The Keeper', say: () => open ? 'Told you. That’s the one people remember.' : 'This one’s yours. I’ve kept it warm for you.', snd: 'hoot' },
  ];
  extra.forEach((p) => {
    const [x, y, w, h] = p.b;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'shop-hit'; b.style.cssText = pct(x, y, w, h); b.setAttribute('aria-label', p.label);
    b.addEventListener('click', (e) => {
      sound.play(p.snd, { x: e.clientX });
      if (p.edit) editSign(); else note(p.say(), x + w / 2, y + h / 2, p.ms);
    });
    hits.append(b);
  });

  /* ---------- scrolling on: the shutter goes up by itself, and the camera walks to your door ---------- */
  const DOOR = [855, 712];
  let walked = -1;
  section.addEventListener('pass', (e) => {
    const p = e.detail;
    if (p > .36 && !open && !drag) animateTo(1, () => openShop(true));
    // once the doorway has taken over, the street steps aside so the cabinet underneath shows through at the end
    stage.style.visibility = p > .93 ? 'hidden' : '';
    const u = Math.min(1, Math.max(0, (p - .47) / (.74 - .47))), z = Math.pow(5, u * u * (3 - 2 * u));
    if (Math.abs(z - walked) < .001) return;
    walked = z;
    if (z <= 1.0005) { stage.style.transform = ''; return; }
    bubble.hidden = true;
    const ox = boxEl.offsetLeft + DOOR[0] / IW * boxEl.offsetWidth, oy = boxEl.offsetTop + DOOR[1] / IH * boxEl.offsetHeight;
    stage.style.transformOrigin = `${ox}px ${oy}px`;
    stage.style.transform = `scale(${z.toFixed(4)})`;
  });

  paintName();
})();
