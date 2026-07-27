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
    b.addEventListener('pointerenter', () => sound.play('chime', { gain: .12 }));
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
  const setPhase = (n) => {
    if (n === phase) return; phase = n;
    section.dataset.tour = n;
    now.innerHTML = n === 0 ? 'Scroll to meet them, or click a dome.'
      : n === 1 ? 'Seven pages, each for a different trade. Click any of them. They all work.'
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
        shine(wraps[lit - 1]);
        sound.play(lit === 8 ? 'bell' : 'chime', { gain: lit === 8 ? .35 : .16 });
      }
      litCount = lit;
      wraps.forEach((wr, i) => wr.classList.toggle('lit', i < lit));
    }
    setPhase(lit >= 8 ? 2 : lit >= 1 ? 1 : 0);
  };
  let rq = 0;
  addEventListener('scroll', () => { if (!rq) rq = requestAnimationFrame(() => { rq = 0; tour(); }); }, { passive: true });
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
    { label: 'The Keeper', b: [722, 26, 132, 196], act: (x) => { sound.play('hoot', { x }); return 'Seven pages, each for a business that doesn’t exist. Yet. Every one of them is real and clickable.'; } },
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
