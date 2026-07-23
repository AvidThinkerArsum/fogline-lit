/* Scene 2: Main Street.
   Six identical grey shops that all say "Welcome to our website", and yours in the middle.
   Pull its shutter up and the lights come on; then the fog rolls back and asks which one you remember. */
(() => {
  const section = document.getElementById('street');
  const stage = document.getElementById('streetStage');
  if (!section || !stage || !window.Fog) return;
  const boxEl = document.getElementById('streetBox');
  const hits = document.getElementById('streetHits');
  const bubble = document.getElementById('streetBubble');
  const boardName = document.getElementById('boardName');
  const shutterWell = stage.querySelector('.shutter-well');
  const memory = document.getElementById('memory');
  const memoryBtn = document.getElementById('memoryBtn');
  const cardsEl = document.getElementById('cards');
  const result = document.getElementById('memoryResult');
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

  /* ---------- the business name, from the lighthouse ---------- */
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
    stage.querySelectorAll('.biz-q').forEach((e) => { e.textContent = name || 'yours'; });
    fit();
  };
  document.addEventListener('fogline-name', (e) => { name = e.detail || ''; paintName(); });

  // scale for type that lives on the picture (1 = the picture at its own size)
  new ResizeObserver(() => { boxEl.style.setProperty('--s', (boxEl.clientWidth / IW).toFixed(4)); fit(); }).observe(boxEl);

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
    if (!quiet) setTimeout(() => note(`There it is. ${who}: warm, specific, and impossible to mistake for the shop next door.`, 770, 520), 500);
    memoryBtn.hidden = false;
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
    else if (open) note(name ? `${esc(name)}, open for business. Lit from inside, the way a good page should be.` : 'Open for business. Type your name at the top of the page and it goes on the sign.', 726, 640);
  });

  /* ---------- the other things on your shop ---------- */
  const extra = [
    { b: [700, 552, 145, 66], label: 'Your sign', say: () => name ? `<b>${esc(name)}</b>, in hand-lettered chalk. Not “Welcome to our website”.` : 'A blank sign, waiting for your name. Type it at the top of the page.', snd: 'page' },
    { b: [818, 626, 76, 178], label: 'Door', say: () => open ? 'Come in and see the work. Keep scrolling, or <a href="#cabinet">step inside →</a>' : 'Locked. Pull the shutter up first.', snd: 'creak', ms: 6500 },
    { b: [722, 168, 92, 154], label: 'The Keeper', say: () => open ? 'Told you. That’s the one people remember.' : 'This one’s yours. I’ve kept it warm for you.', snd: 'hoot' },
  ];
  extra.forEach((p) => {
    const [x, y, w, h] = p.b;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'shop-hit'; b.style.cssText = pct(x, y, w, h); b.setAttribute('aria-label', p.label);
    b.addEventListener('click', (e) => { sound.play(p.snd, { x: e.clientX }); note(p.say(), x + w / 2, y + h / 2, p.ms); });
    hits.append(b);
  });

  /* ---------- the memory test ---------- */
  const deck = [1, 2, 3, 4, 5, 6].map((n) => ({ src: `art/card-${n}.webp`, yours: false })).concat({ src: 'art/card-yours.webp', yours: true });
  let t0 = 0, done = false;
  const startTest = () => {
    bubble.hidden = true; done = false;
    fog.clearMask(); fog.density(1.9, 1.2);
    stage.classList.add('fogged');
    sound.play('whoosh', { gain: .8 });
    memoryBtn.hidden = true;
    setTimeout(() => {
      const order = deck.slice().sort(() => Math.random() - .5);
      cardsEl.innerHTML = '';
      order.forEach((c) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'card-pick';
        b.setAttribute('aria-label', c.yours ? 'A shop with warm light in the window' : 'A plain grey shop');
        b.innerHTML = `<img src="${c.src}" alt="">` + (c.yours && name ? `<span class="card-name">${esc(name)}</span>` : '');
        b.addEventListener('click', (e) => pick(b, c, e));
        cardsEl.append(b);
      });
      result.textContent = '';
      memory.hidden = false;
      t0 = performance.now();
    }, reduced ? 0 : 1100);
  };
  const pick = (b, c, e) => {
    if (done) return;
    if (c.yours) {
      done = true;
      const secs = ((performance.now() - t0) / 1000).toFixed(1);
      b.classList.add('right');
      sound.play('chime', { x: e.clientX });
      const who = name ? esc(name) : 'Yours';
      result.innerHTML = `${who}, in ${secs} seconds. You didn’t have to think. That’s the whole job: being the one they remember. <a href="#start">Make mine →</a> &nbsp; <a href="#" data-again>Again</a>`;
    } else {
      b.classList.add('wrong');
      sound.play('pop', { x: e.clientX, gain: .6 });
      result.textContent = 'That’s one of the grey ones. Honestly, we couldn’t tell them apart either.';
    }
  };
  result.addEventListener('click', (e) => {
    if (!e.target.matches('[data-again]')) return;
    e.preventDefault();
    memory.hidden = true; fog.density(1, 1); stage.classList.remove('fogged');
    setTimeout(startTest, 500);
  });
  memoryBtn.addEventListener('click', startTest);

  /* ---------- scrolling on: the shutter goes up by itself, and the camera walks to your door ---------- */
  const DOOR = [855, 712];
  let walked = -1;
  section.addEventListener('pass', (e) => {
    const p = e.detail;
    if (p > .36 && !open && !drag) animateTo(1, () => openShop(true));
    // once the doorway has taken over, the street steps aside so the cabinet underneath shows through at the end
    stage.style.visibility = p > .93 ? 'hidden' : '';
    memoryBtn.style.visibility = p > .45 ? 'hidden' : '';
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
