/* Scene 6: the stage. See your page before you pay.
   The curtain opens on the offer itself, played out on the little theatre's stage as you scroll:
     1. your web address is written on an envelope (type it on the left and it's written there),
     2. the envelope is stamped and goes out, and 72 hours pass in the workshop: the painted sky turns
        three times and the five lanterns light one by one, like a clock,
     3. the envelope comes back, and your new first screen comes out of it. Free; you decide after.
   The gold tassel opens the curtain too (drag it down, or tap it). The stage slides in live from the
   workbench, and holds still while the velvet falls on the way to the box office. */
(() => {
  const section = document.getElementById('curtain');
  if (!section) return;
  const pin = section.querySelector('.cur-pin');
  const copy = section.querySelector('.curtain-copy');
  const stage = document.getElementById('curStage');
  const boxEl = document.getElementById('curBox');
  const set = document.getElementById('curSet');
  const bubble = document.getElementById('curBubble');
  const offer = document.getElementById('curOffer');
  const site = document.getElementById('curSite');
  const hoursEl = document.getElementById('curHours');
  const sun = set.querySelector('.set-sun'), moon = set.querySelector('.set-moon');
  const glows = [...section.querySelectorAll('.lantern-glow')];
  const items = [...section.querySelectorAll('#curSteps li')];
  const sound = window.FogSound || { play() {} };
  const IW = 1536, IH = 1024;
  const pct = (x, y, w, h) => `left:${x / IW * 100}%;top:${y / IH * 100}%;width:${w / IW * 100}%;height:${h / IH * 100}%`;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (u) => u * u * (3 - 2 * u);
  const still = () => document.documentElement.classList.contains('film-still');
  const narrow = () => innerWidth <= 760 || innerWidth / innerHeight < 1.2;

  // the set fills the theatre's opening, behind the velvet
  set.style.cssText = pct(700, 258, 421, 442);

  /* ---------- your web address, written on the envelope and carried to the form ---------- */
  const tidy = (v) => (v || '').trim().replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/+$/, '');
  const paintSite = (v) => {
    const t = tidy(v) || 'yourbusiness.com';
    document.getElementById('curTo').textContent = t;
    document.getElementById('curUrl').textContent = t;
    section.classList.toggle('typed', !!tidy(v));
  };
  const formSite = () => document.querySelector('#start input[name="website"]');
  try { site.value = localStorage.getItem('fogline-site') || ''; } catch (e) {}
  paintSite(site.value);
  let lastScratch = 0;
  site.addEventListener('input', () => {
    paintSite(site.value);
    try { localStorage.setItem('fogline-site', site.value.trim()); } catch (e) {}
    const f = formSite(); if (f) f.value = site.value.trim();
    const now = performance.now();
    if (now - lastScratch > 260) { lastScratch = now; sound.play('scratch', { gain: .5, dur: .25 }); }
  });
  // Enter in the field sends it: the show moves on to the envelope going out
  site.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); goStep(2); } });
  // the button takes the address with it to the form
  offer.querySelector('[data-preset]').addEventListener('click', () => {
    const f = formSite(); if (f && site.value.trim()) f.value = site.value.trim();
  });

  /* ---------- notes ---------- */
  let timer = 0;
  const note = (html, ix, iy, ms = 3600) => {
    bubble.querySelector('p').innerHTML = html; bubble.hidden = false;
    bubble.style.animation = 'none'; void bubble.offsetWidth; bubble.style.animation = '';
    const br = boxEl.getBoundingClientRect(), sr = stage.getBoundingClientRect(), s = br.width / IW;
    const px = br.left - sr.left + ix * s, py = br.top - sr.top + iy * s;
    const sw = stage.clientWidth, bw = Math.min(bubble.offsetWidth, sw - 24), left = px > sw * .6;
    bubble.style.left = Math.max(12, Math.min(sw - bw - 12, left ? px - bw - 16 : px + 16)) + 'px';
    bubble.style.top = Math.max(12, Math.min(stage.clientHeight - bubble.offsetHeight - 12, py - bubble.offsetHeight / 2)) + 'px';
    clearTimeout(timer); timer = setTimeout(() => { bubble.hidden = true; }, ms);
  };

  /* ---------- the parts you can touch ---------- */
  const hit = (label, b, cls = '') => {
    const el = document.createElement('button');
    el.type = 'button'; el.className = 'cur-hit ' + cls; el.style.cssText = pct(...b); el.setAttribute('aria-label', label);
    boxEl.append(el); return el;
  };
  // the tassel: drag it down (or tap it) and the curtain opens
  const tassel = hit('Pull the tassel to open the curtain', [1128, 262, 80, 380], 'tassel');
  const openUp = () => {
    if (flags.open) return;
    pulled = true; render(still() ? 1 : progress());
    goStep(1);
  };
  let startY = null, moved = false;
  tassel.addEventListener('pointerdown', (e) => { startY = e.clientY; moved = false; try { tassel.setPointerCapture(e.pointerId); } catch (err) {} });
  tassel.addEventListener('pointermove', (e) => {
    if (startY === null || flags.open) return;
    const dy = e.clientY - startY;
    if (dy > 6) { moved = true; section.classList.add('peek'); }
    if (dy > 40) { section.classList.remove('peek'); openUp(); }
  });
  tassel.addEventListener('pointerup', (e) => { if (!flags.open && (!moved || e.clientY - startY > 10)) openUp(); startY = null; section.classList.remove('peek'); });
  tassel.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openUp(); } });

  hit('The envelope', [770, 330, 280, 300]).addEventListener('click', (e) => {
    sound.play('page', { x: e.clientX, gain: .7 });
    if (!flags.open) return note('Behind the curtain. Give the tassel a pull.', 910, 480);
    note(!flags.sent ? 'Your web address goes on this. Type it on the left and watch it written here. That’s your whole part.'
      : !flags.back ? 'Out of the door and onto our bench. Nothing for you to do for 72 hours.'
      : 'Your new first screen. Look at it as long as you like. Love it, and we build the rest. If not, you owe nothing.', 910, 480);
  });
  hit('Lamp', [850, 0, 200, 150]).addEventListener('click', (e) => {
    const off = section.classList.toggle('lamp-off');
    sound.play('clunk', { x: e.clientX, gain: .6 });
    note(off ? 'Lamp off. The stage still has its lanterns.' : 'Lamp on.', 950, 120, 2200);
  });
  hit('The lanterns', [700, 736, 420, 150]).addEventListener('click', (e) => {
    sound.play('chime', { x: e.clientX, gain: .35 });
    note('The lanterns are our clock: one lights for every fourteen-odd hours we work. All five lit, and your first screen is ready.', 910, 790);
  });
  // the Keeper lifts its lantern: when the curtain opens, when the page is shown, and when you ask
  const owl = window.KeeperPerch?.('curtain', stage.querySelector('.stage-img'), { light: stage.querySelector('.cur-owl-light') });
  hit('The Keeper', [1205, 495, 245, 420]).addEventListener('click', (e) => {
    owl?.lift();
    sound.play('hoot', { x: e.clientX });
    note(!flags.open ? 'The cord, on the right. Give it a pull.' : !flags.sent ? 'Just the address. No logins, no forms, no call needed yet.'
      : !flags.back ? 'Three nights in the workshop. I keep my lantern lit.' : 'Seen it first, and paid nothing. That’s how it should work.', 1290, 600);
  });

  /* ---------- the scroll runs the show ----------
     Progress through the tall section, 0 → 1. The steps start at STEPS; inside step 2 the hours run with the scroll. */
  const STEPS = [.08, .28, .66];
  const SENT = .3, H0 = .36, H1 = .64, OPEN = .72, SHOWN = .8;
  const GO = [.14, .5, .84]; // where each numbered step takes you
  const progress = () => {
    const r = section.getBoundingClientRect(), run = section.offsetHeight - innerHeight;
    return run < 10 ? 1 : clamp(-r.top / run);
  };
  const goStep = (n) => {
    if (still()) return;
    const run = section.offsetHeight - innerHeight;
    scrollTo({ top: section.getBoundingClientRect().top + scrollY + run * GO[n - 1], behavior: 'smooth' });
  };
  items.forEach((li, i) => li.querySelector('button').addEventListener('click', () => goStep(i + 1)));

  // the painted sky over 72 hours: hour 0 is six in the evening, so it's dusk when it starts and dusk when it's done
  const sky = (h) => {
    const t = (18 + h) % 24;
    set.style.setProperty('--day', Math.max(0, Math.sin((t - 6) / 12 * Math.PI)).toFixed(3));
    const arc = (el, u) => {
      const on = u >= -.05 && u <= 1.05;
      el.style.opacity = on ? 1 : 0;
      if (on) { el.style.left = (8 + u * 84).toFixed(2) + '%'; el.style.top = (14 + Math.pow(u - .5, 2) * 4 * 46).toFixed(2) + '%'; }
    };
    arc(sun, (t - 6) / 12);
    arc(moon, ((t - 18 + 24) % 24) / 12);
  };

  let step = -1, hoursShown = -1, litCount = 0, pulled = false, lastPart = -1;
  const flags = { open: false, sent: false, back: false, opened: false, shown: false };
  const flag = (name, on, onForward) => {
    if (flags[name] === on) return;
    flags[name] = on; section.classList.toggle(name, on);
    if (on && onForward) onForward();
  };
  const render = (p) => {
    const n = STEPS.filter((t) => p >= t).length;
    if (n !== step) {
      step = n; section.dataset.step = n;
      items.forEach((li, i) => {
        li.classList.toggle('done', i < n - 1); li.classList.toggle('now', i === n - 1);
        const b = li.querySelector('button');
        if (i === n - 1) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
    }
    // the drapes part with the scroll, from the first moment you scroll here until step 1 is under way
    const byScroll = smooth(clamp((p - .015) / .13)), part = pulled || still() ? 1 : byScroll;
    if (Math.abs(part - lastPart) > .002) { lastPart = part; section.style.setProperty('--part', part.toFixed(3)); section.classList.toggle('parting', part > .002); }
    section.classList.toggle('pulled', pulled);
    if (byScroll >= .999) pulled = false; // the scroll has caught up with the tassel
    flag('open', n >= 1 || pulled, () => { sound.play('whoosh', { gain: .7 }); sound.play('creak', { delay: .15, gain: .4 }); setTimeout(() => owl?.lift(19, 2000), 500); });
    flag('sent', p >= SENT, () => { sound.play('pop', { gain: .8 }); sound.play('whoosh', { delay: .35, gain: .5 }); });
    flag('back', p >= H1, () => sound.play('whoosh', { gain: .55 }));
    flag('opened', p >= OPEN, () => { sound.play('page'); sound.play('page', { delay: .3, gain: .6 }); });
    flag('shown', p >= SHOWN, () => { sound.play('bell', { gain: .4 }); owl?.lift(19, 2000); });
    // the hours, and the lanterns that count them
    const h = Math.round(clamp((p - H0) / (H1 - H0)) * 72);
    if (h !== hoursShown) {
      const before = hoursShown; hoursShown = h;
      hoursEl.textContent = h;
      sky(h);
      section.classList.toggle('counting', h > 0);
      section.classList.toggle('ready', h >= 72);
      const lit = Math.min(5, Math.floor(h / 14.4 + 1e-6));
      glows.forEach((g, i) => g.classList.toggle('on', i < lit));
      if (before >= 0 && h > before) {
        if (lit > litCount) sound.play('chime', { gain: .3 + lit * .04 });
        else if (Math.floor(h / 12) > Math.floor(before / 12)) sound.play('tick', { gain: .5 });
      }
      litCount = lit;
    }
  };

  // the workshop's music box carries on here, a little quieter: it's the same room
  let shopOn = false;
  const music = () => {
    const r = section.getBoundingClientRect();
    const v = (r.top < innerHeight * .5 && r.bottom > innerHeight * .5) || pin.classList.contains('held');
    if (v !== shopOn) { shopOn = v; sound.workshop?.(v ? .6 : 0, 'stage'); }
  };
  const update = () => { music(); render(still() ? 1 : progress()); };
  let rq = 0;
  addEventListener('scroll', () => { if (!rq) rq = requestAnimationFrame(() => { rq = 0; update(); }); }, { passive: true });
  addEventListener('resize', update);
  document.addEventListener('fogline-sound', () => { shopOn = false; music(); });
  update();

  /* ---------- arriving and leaving: the live stage, never a picture of it ----------
     Arriving, it slides in from the right on the same eased path as the workbench leaving (bench.js), so they
     move as one strip, and the curtain twitches open as the drawing slips in behind it.
     Leaving, it holds still under the falling velvet until the velvet has covered it. */
  const entry = document.getElementById('benchExit'), exit = document.getElementById('curExit');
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
  // the drawing is carried in from the workbench and slips behind the theatre: everything in the passage is
  // cut off at the theatre's left post (x 645 in the picture), wherever the sliding stage has got to
  const POST = 645;
  const passPin = entry?.querySelector('.pass-pin');
  const stageImg = stage.querySelector('.stage-img') || stage.querySelector('img');
  let slipped = false;
  const cut = (on) => {
    if (!passPin) return;
    if (!on) { passPin.style.clipPath = ''; return; }
    const r = stageImg.getBoundingClientRect(), x = r.left + POST / IW * r.width;
    passPin.style.clipPath = x < innerWidth ? `inset(0 ${Math.max(0, innerWidth - x).toFixed(1)}px 0 0)` : '';
  };
  entry?.addEventListener('pass', (e) => {
    const p = e.detail;
    if (!(p > .3 && p < 1 && inside(entry))) { letGo('in'); cut(false); return; }
    hold('in', slideX(p));
    cut(true);
    if (p > .6 && !slipped) sound.play('whoosh', { gain: .3 });
    slipped = p > .6;
  });
  exit?.addEventListener('pass', (e) => {
    const p = e.detail;
    if (p > 0 && p < .5 && inside(exit)) hold('out', 0); else letGo('out');
  });
  addEventListener('scroll', () => {
    if (holder === 'in' && entry && !inside(entry)) { letGo('in'); cut(false); }
    if (holder === 'out' && exit && !inside(exit)) letGo('out');
  }, { passive: true });

  // on a phone the address and the button come after the stage, not squeezed into the screen with it
  // (after the whole section, so the pinned stage never sits on top of it)
  const place = () => {
    const n = narrow() && !still();
    if (n && offer.parentElement === copy) section.after(offer);
    if (!n && offer.parentElement !== copy) copy.append(offer);
    offer.classList.toggle('cur-after', offer.parentElement !== copy);
  };
  addEventListener('resize', place);
  place();
})();
