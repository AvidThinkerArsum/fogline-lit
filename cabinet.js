/* Scene 4: the cabinet.
   Eight glass domes over one picture. Seven hold pages we built: click one and the view leans in,
   then the live page opens. The eighth is empty, with a card that takes the visitor's name.
   You arrive out of the light from Wren Coffee's doorway; scrolling then names the domes one at a time,
   each glass catching the light as it does, the empty one last. */
(() => {
  const section = document.getElementById('cabinet');
  const stage = document.getElementById('cabStage');
  if (!section || !stage) return;
  const boxEl = document.getElementById('cabBox');
  const bubble = document.getElementById('cabBubble');
  const card = section.querySelector('.cab-card');
  const cardName = document.getElementById('cabCardName');
  const sound = window.FogSound || { play() {} };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'off';
  const IW = 1536, IH = 1024;
  const pct = (x, y, w, h) => `left:${x / IW * 100}%;top:${y / IH * 100}%;width:${w / IW * 100}%;height:${h / IH * 100}%`;
  const esc = (v) => v.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  let name = '';
  try { name = (localStorage.getItem('fogline-name') || '').trim(); } catch (e) {}

  new ResizeObserver(() => boxEl.style.setProperty('--s', (boxEl.clientWidth / IW).toFixed(4))).observe(boxEl);

  /* ---------- notes ---------- */
  let timer = 0;
  const note = (html, ix, iy, ms = 3000) => {
    bubble.querySelector('p').innerHTML = html;
    bubble.hidden = false;
    bubble.style.animation = 'none'; void bubble.offsetWidth; bubble.style.animation = '';
    const br = boxEl.getBoundingClientRect(), sr = stage.getBoundingClientRect(), s = br.width / IW;
    const pt = { x: br.left - sr.left + ix * s, y: br.top - sr.top + iy * s };
    const sw = stage.clientWidth, bw = Math.min(bubble.offsetWidth, sw - 24);
    const left = pt.x > sw * .62;
    bubble.style.left = Math.max(12, Math.min(sw - bw - 12, left ? pt.x - bw - 16 : pt.x + 16)) + 'px';
    bubble.style.top = Math.max(12, Math.min(stage.clientHeight - bubble.offsetHeight - 12, pt.y - bubble.offsetHeight / 2)) + 'px';
    bubble.style.setProperty('--ox', left ? '100%' : '0%');
    clearTimeout(timer); timer = setTimeout(() => { bubble.hidden = true; }, ms);
  };

  /* ---------- the empty dome's card ---------- */
  const paintCard = () => {
    cardName.textContent = name ? `${name}, next` : '';
    const fly = document.getElementById('flyName'); // the same card, flying to the workbench
    if (fly) fly.textContent = name;
    card.classList.toggle('on', !!name);
  };
  document.addEventListener('fogline-name', (e) => { name = e.detail || ''; paintCard(); });
  paintCard();

  /* ---------- the domes ---------- */
  const domes = [
    { name: 'Ondine', slug: 'ondine', what: 'Watchmaker', b: [628, 378, 175, 228] },
    { name: 'Vauclère', slug: 'vauclere', what: 'Automaker', b: [826, 378, 186, 228] },
    { name: 'Vesper', slug: 'vesper', what: 'Cascades retreat', b: [1030, 378, 190, 228] },
    { name: 'Longlight', slug: 'longlight', what: 'Wedding barn', b: [1236, 378, 184, 228] },
    { name: 'Thornfield', slug: 'thornfield', what: 'Wedding venue', b: [626, 645, 182, 247] },
    { name: 'Halden', slug: 'halden', what: 'Landscaper', b: [826, 645, 186, 247] },
    { name: 'Fernwright', slug: 'fernwright', what: 'Remodeler', b: [1030, 645, 190, 247] },
    { name: null, what: 'Yours, next', b: [1234, 645, 186, 247] },
  ];
  let zoomed = false;
  // the Keeper, on top, looks down at whichever page you're on
  const owl = window.KeeperPerch?.('cabinet', boxEl.querySelector('.stage-img'));
  const lookAt = ([x, y, w, h], ms) => owl?.look(x + w / 2, y + h / 2, ms);
  const zoomTo = (ix, iy) => {
    boxEl.style.transformOrigin = `${ix / IW * 100}% ${iy / IH * 100}%`;
    section.classList.add('zoomed'); zoomed = true;
    bubble.hidden = true;
  };
  const zoomOut = () => { section.classList.remove('zoomed'); zoomed = false; };
  const modal = document.getElementById('modal');
  modal?.addEventListener('close', () => setTimeout(zoomOut, 150));

  domes.forEach((d) => {
    const [x, y, w, h] = d.b;
    const wrap = document.createElement('div');
    wrap.className = 'dome-wrap'; wrap.style.cssText = pct(x, y, w, h);
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'dome'; b.style.cssText = 'inset:0;width:100%;height:100%';
    b.setAttribute('aria-label', d.name ? `${d.name}, ${d.what}: open the live page` : 'The empty dome: yours, next');
    const plaque = document.createElement('span');
    plaque.className = 'plaque'; plaque.setAttribute('aria-hidden', 'true');
    plaque.innerHTML = d.name ? `${d.name}<i> · ${d.what}</i>` : 'Yours, next';
    b.addEventListener('pointerenter', () => { sound.play('chime', { gain: .12 }); lookAt(d.b, 2400); });
    b.addEventListener('focus', () => lookAt(d.b, 2400));
    b.addEventListener('click', (e) => {
      if (zoomed) return;
      if (!d.name) {
        wrap.classList.remove('shine'); void wrap.offsetWidth; wrap.classList.add('shine');
        sound.play('bell', { x: e.clientX, gain: .5 });
        const who = name ? `This dome has <b>${esc(name)}</b> on the card already.` : 'Empty, for now. Type your business name at the top and it goes on the card.';
        note(`${who} Our first five clients get a year of Care free. <a href="#start">Claim this dome →</a>`, x + w / 2, y + h / 2);
        return;
      }
      b.classList.add('seen');
      wrap.classList.remove('shine'); void wrap.offsetWidth; wrap.classList.add('shine');
      sound.play('whoosh', { x: e.clientX, gain: .6 });
      const url = `https://avidthinkerarsum.github.io/${d.slug}/`, show = () => window.FogPreview?.(d.name, url);
      // phones open the page in a new tab, which must happen straight from the tap
      if (innerWidth < 760 || !modal?.showModal || reduced) { show(); return; }
      zoomTo(x + w / 2, y + h / 2);
      setTimeout(show, 850);
    });
    wrap.append(b, plaque);
    boxEl.append(wrap);
  });

  /* ---------- the tour: you arrive out of the light from Wren's door, then scrolling names the domes one at a time ---------- */
  const streetSec = document.getElementById('street');
  const glow = document.createElement('div');
  glow.className = 'cab-light'; glow.setAttribute('aria-hidden', 'true');
  section.querySelector('.cab-pin').append(glow);
  const wraps = [...boxEl.querySelectorAll('.dome-wrap')];
  const now = document.getElementById('cabNow');
  const shine = (wr) => { wr.classList.remove('shine'); void wr.offsetWidth; wr.classList.add('shine'); };
  let phase = -1, litCount = -1;
  const tap = matchMedia('(hover: none)').matches ? 'tap' : 'click';
  const setPhase = (n) => {
    if (n === phase) return; phase = n;
    section.dataset.tour = n;
    now.innerHTML = n === 0 ? `Scroll to meet them, or ${tap} a dome.`
      : n === 1 ? `Seven pages, each for a different trade. ${tap === 'tap' ? 'Tap' : 'Click'} any of them. They all work.`
      : name ? `The eighth dome already has <b>${esc(name)}</b> on its card. <a href="#start">Claim it →</a>` : 'The eighth dome is empty. It’s for you. <a href="#start">Claim it →</a>';
  };
  setPhase(0);

  const clamp = (v) => Math.min(1, Math.max(0, v));
  const STEP0 = .17, EACH = .08; // dome i lights at STEP0 + i * EACH; the empty one (i = 7) last
  const tour = () => {
    if (reduced) { glow.style.opacity = 0; wraps.forEach((wr) => wr.classList.add('lit')); setPhase(2); return; }
    const r = section.getBoundingClientRect(), run = section.offsetHeight - innerHeight;
    if (run < 10) return;
    const p = clamp(-r.top / run);
    // once the cabinet has taken over, Main Street's last frame (its light) steps away instead of sliding up over it
    streetSec?.classList.toggle('behind', r.top < -1);
    // the light from the doorway clears, and the cabinet is there in it
    glow.style.opacity = (1 - clamp(p / .11)).toFixed(3);
    section.classList.toggle('arrived', p > .07);
    const lit = Math.max(0, Math.min(8, Math.floor((p - STEP0) / EACH) + 1));
    if (lit !== litCount) {
      if (lit > litCount && litCount >= 0) {
        // the one that just lit: its glass shines and it rings (the empty one with the bell)
        shine(wraps[lit - 1]); lookAt(domes[lit - 1].b, 1800);
        sound.play(lit === 8 ? 'bell' : 'chime', { gain: lit === 8 ? .35 : .16 });
      }
      litCount = lit;
      wraps.forEach((wr, i) => wr.classList.toggle('lit', i < lit));
    }
    setPhase(lit >= 8 ? 2 : lit >= 1 ? 1 : 0);
  };
  /* ---------- the room is alive: late sun through the leaves outside, moving on the wall, dust turning in it ---------- */
  const sun = document.createElement('div');
  sun.className = 'cab-sun'; sun.setAttribute('aria-hidden', 'true');
  sun.innerHTML = '<i class="cs-shafts"></i><i class="cs-leaves"></i><canvas class="cs-dust"></canvas>';
  stage.prepend(sun);
  if (!reduced) {
    const cv = sun.querySelector('canvas'), cx = cv.getContext('2d');
    let W = 0, H = 0, motes = [], running = false, last = 0;
    const size = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      motes = Array.from({ length: Math.round(W * H / 14000) }, () => ({
        x: Math.random() * W, y: Math.random() * H, r: .6 + Math.random() * 1.6,
        vx: 4 + Math.random() * 8, vy: -2 + Math.random() * 5, ph: Math.random() * 6.28, sp: .4 + Math.random() * .8,
      }));
    };
    const frame = (t) => {
      if (!running) return;
      const dt = Math.min(.05, (t - (last || t)) / 1000); last = t;
      cx.clearRect(0, 0, W, H);
      for (const m of motes) {
        m.x += (m.vx + Math.sin(t / 1900 + m.ph) * 6) * dt; m.y += (m.vy + Math.cos(t / 2300 + m.ph) * 4) * dt;
        if (m.x > W + 4) m.x = -4; if (m.y > H + 4) m.y = -4; if (m.y < -4) m.y = H + 4;
        // brightest where the beam is: a band running down and to the right from the top left
        const band = Math.exp(-Math.pow((m.y - m.x * .62 - H * .05) / (H * .28), 2));
        const a = band * (.25 + .55 * (.5 + .5 * Math.sin(t / 700 * m.sp + m.ph)));
        if (a < .02) continue;
        cx.fillStyle = `rgba(255, 228, 180, ${a.toFixed(3)})`;
        cx.beginPath(); cx.arc(m.x, m.y, m.r, 0, 6.283); cx.fill();
      }
      requestAnimationFrame(frame);
    };
    new ResizeObserver(size).observe(cv);
    new IntersectionObserver(([e]) => {
      const was = running; running = e.isIntersecting;
      if (running && !was) { last = 0; requestAnimationFrame(frame); }
    }).observe(section);
  }

  /* ---------- leaving: the scene itself holds still and slides away while the card flies to the workbench ---------- */
  const pin = section.querySelector('.cab-pin');
  const exit = document.getElementById('cabExit');
  const release = () => { pin.classList.remove('held'); section.style.zIndex = ''; pin.style.transform = pin.style.opacity = ''; };
  exit?.addEventListener('pass', (e) => {
    const er = exit.getBoundingClientRect();
    const p = e.detail, on = p > 0 && p < 1 && er.top < 0 && er.bottom > innerHeight;
    pin.classList.toggle('held', on);
    section.style.zIndex = on ? 2 : ''; // above the workbench waiting underneath, below the flying card
    if (!on) { release(); return; }
    // the same eased path the workbench comes in on (bench.js), one screen to its left, so they slide as one strip
    const sm = (v) => v * v * (3 - 2 * v), seg = (v, t0, t1) => sm(Math.min(1, Math.max(0, (v - t0) / (t1 - t0))));
    const benchX = p <= .33 ? 1.1 - .1 * seg(p, .3, .33) : 1 - seg(p, .33, .78);
    const x = Math.min(0, benchX - 1);
    pin.style.transform = x < 0 ? `translateX(${(x * 100).toFixed(2)}vw)` : '';
    pin.style.opacity = p > .78 ? Math.max(0, 1 - (p - .78) / .02).toFixed(3) : '';
  });

  let rq = 0;
  addEventListener('scroll', () => { if (!rq) rq = requestAnimationFrame(() => {
    rq = 0; tour();
    if (pin.classList.contains('held') && exit) { const er = exit.getBoundingClientRect(); if (er.top >= 0 || er.bottom <= innerHeight) release(); }
  }); }, { passive: true });
  addEventListener('resize', tour);
  tour();

  /* ---------- the rest of the cabinet ---------- */
  let lights = true;
  const parts = [
    { label: 'Cabinet lamp', b: [940, 282, 170, 78], act: (x) => {
      lights = !lights; section.classList.toggle('lights-out', !lights);
      sound.play('clunk', { x, gain: .6 });
      return lights ? 'Lights on. Good work deserves to be seen.' : 'Lights off. Same seven pages, and nobody can see a thing. That’s most websites.';
    } },
    { label: 'The Keeper', b: [722, 26, 132, 196], act: (x) => { sound.play('hoot', { x }); lookAt(domes[0].b, 1500); setTimeout(() => lookAt(domes[3].b, 1500), 650); return 'Seven pages, each for a business that doesn’t exist. Yet. Every one of them is real and clickable.'; } },
    { label: 'Cabinet door', b: [1438, 546, 48, 128], act: (x) => { sound.play('creak', { x }); return 'Unlocked. Nothing in here is a mock-up. Lift any dome and you’re inside a working page.'; } },
    { label: 'Window', b: [965, 0, 370, 205], act: (x) => { sound.play('whoosh', { x, gain: .4 }); return 'Blue hour. Our favourite time to ship something.'; } },
  ];
  parts.forEach((p) => {
    const [x, y, w, h] = p.b;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'cab-hit'; b.style.cssText = pct(x, y, w, h); b.setAttribute('aria-label', p.label);
    b.addEventListener('click', (e) => { if (!zoomed) note(p.act(e.clientX), x + w / 2, y + h / 2); });
    boxEl.append(b);
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && zoomed && !modal?.open) zoomOut(); });
})();
