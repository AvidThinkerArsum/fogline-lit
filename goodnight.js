/* Scene 9: goodnight.
   The Keeper asleep in its armchair at the very end of the page, breathing (owl.js draws it). Stroke it and
   its feathers lift under your hand; click it and it ruffles; its ears flick; bother it enough and one eye
   opens. Z's drift up as it breathes out. Turn the lantern down and the page says goodnight, by name if it has one. */
(() => {
  const section = document.getElementById('goodnight');
  if (!section) return;
  const stage = document.getElementById('gnStage');
  const boxEl = document.getElementById('gnBox');
  const bubble = document.getElementById('gnBubble');
  const zs = document.getElementById('gnZs');
  const hello = document.getElementById('gnHello');
  const sound = window.FogSound || { play() {} };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'off';
  const IW = 1536, IH = 1024;
  const pct = (x, y, w, h) => `left:${x / IW * 100}%;top:${y / IH * 100}%;width:${w / IW * 100}%;height:${h / IH * 100}%`;
  new ResizeObserver(() => boxEl.style.setProperty('--s', (boxEl.clientWidth / IW).toFixed(4))).observe(boxEl);
  let name = '';
  try { name = (localStorage.getItem('fogline-name') || '').trim(); } catch (e) {}
  document.addEventListener('fogline-name', (e) => { name = (e.detail || '').trim(); if (section.classList.contains('out')) paint(); });

  let timer = 0;
  const note = (html, ix, iy, ms = 3000) => {
    bubble.querySelector('p').innerHTML = html; bubble.hidden = false;
    bubble.style.animation = 'none'; void bubble.offsetWidth; bubble.style.animation = '';
    const br = boxEl.getBoundingClientRect(), sr = stage.getBoundingClientRect(), s = br.width / IW;
    const px = br.left - sr.left + ix * s, py = br.top - sr.top + iy * s;
    const sw = stage.clientWidth, bw = Math.min(bubble.offsetWidth, sw - 24), lft = px > sw * .66;
    bubble.style.left = Math.max(12, Math.min(sw - bw - 12, lft ? px - bw - 16 : px + 16)) + 'px';
    bubble.style.top = Math.max(12, Math.min(stage.clientHeight - bubble.offsetHeight - 12, py - bubble.offsetHeight / 2)) + 'px';
    clearTimeout(timer); timer = setTimeout(() => { bubble.hidden = true; }, ms);
  };

  /* ---------- Z's ---------- */
  const z = (delay = 0) => setTimeout(() => {
    const i = document.createElement('i');
    i.textContent = 'z';
    i.style.fontSize = `calc(var(--s, 1) * ${30 + Math.random() * 24}px)`;
    zs.append(i);
    setTimeout(() => i.remove(), 3300);
  }, delay);
  let visible = false;
  const owl = window.KeeperOwl?.(boxEl, stage.querySelector('.stage-img'), { reduced });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; owl?.show(visible); }).observe(stage);
  if (owl) new IntersectionObserver(([e], me) => { if (e.isIntersecting) { owl.near(); me.disconnect(); } }, { rootMargin: '100% 0px' }).observe(stage);
  // it snores while it sleeps, one snore to a breath; bothered, it's quiet for a breath or two before it drops off again
  let hush = 0;
  const snore = () => {
    const r = stage.getBoundingClientRect(), mid = innerHeight / 2;
    if (!visible || document.hidden || r.top > mid || r.bottom < mid || performance.now() < hush) return;
    const b = boxEl.getBoundingClientRect();
    sound.play('snore', { x: b.left + b.width * .45, gain: .75 });
  };
  let breaths = 0;
  if (owl && !reduced) owl.onBreath = () => { if (!owl.peeking) { z(); if (breaths++ % 2) z(700); snore(); } };
  else setInterval(() => { if (!visible) return; if (!reduced) { z(); z(700); } snore(); }, 4600);

  /* ---------- a loose feather or two ---------- */
  let plume = null;
  const drawPlume = () => {
    const c = document.createElement('canvas'); c.width = 60; c.height = 150;
    const g = c.getContext('2d'); g.lineCap = 'round';
    for (let i = 0; i < 230; i++) { // barbs, root to tip, leaning toward the tip
      const t = i / 229, y = 128 - t * 112, w = Math.sin(Math.PI * Math.min(1, .1 + t * .92)) ** .7 * 21, bar = Math.sin(t * 15) + Math.random() * .9 > .95;
      [-1, 1].forEach((s) => {
        const l = w * (.86 + Math.random() * .14) * (t < .22 ? .75 + Math.random() * .35 : 1);
        const v = Math.random() * 16, k = bar ? [128, 98, 80] : [205, 178, 156];
        g.strokeStyle = `rgba(${k.map((n) => Math.round(n - v - (s > 0 ? 14 : 0))).join()},${t < .22 ? .5 : .95})`; g.lineWidth = 1.1;
        g.beginPath(); g.moveTo(30 + Math.sin(t * 2.4) * 4, y); g.quadraticCurveTo(30 + s * l * .6, y - 3, 30 + Math.sin(t * 2.4) * 4 + s * l, y - 13); g.stroke();
      });
    }
    g.strokeStyle = 'rgba(214,196,172,.9)'; g.lineWidth = 1.6; g.beginPath();
    for (let t = -.16; t <= .97; t += .03) g.lineTo(30 + Math.sin(t * 2.4) * 4, 128 - t * 112);
    g.stroke();
    return c.toDataURL();
  };
  const shed = (n) => {
    if (reduced || document.querySelectorAll('.gn-plume').length > 7) return;
    plume = plume || drawPlume();
    for (let k = 0; k < n; k++) {
      const i = document.createElement('img'); i.src = plume; i.alt = ''; i.className = 'gn-plume'; i.setAttribute('aria-hidden', 'true');
      const x0 = 520 + Math.random() * 340, y0 = 200 + Math.random() * 180, side = x0 < 700 ? -1 : 1, size = 20 + Math.random() * 12, floor = 830 + Math.random() * 90;
      i.style.width = size / IW * 100 + '%'; boxEl.append(i);
      const s = boxEl.clientWidth / IW, frames = [], N = 24, turn = Math.random() * 360, sway = 26 + Math.random() * 22, drift = side * (110 + Math.random() * 130);
      for (let f = 0; f <= N; f++) {
        const t = f / N, pop = Math.min(1, t / .12), swing = Math.sin(t * Math.PI * 5 + k) * sway * (1 - t * .5) * pop;
        const x = x0 + drift * (1 - (1 - t) ** 2) + swing, y = y0 - 46 * Math.sin(Math.PI * Math.min(1, t / .3)) * (t < .3 ? 1 : 0) + (floor - y0) * Math.max(0, (t - .1) / .9) ** 1.25;
        frames.push({ transform: `translate(${x * s}px, ${y * s}px) rotate(${turn + swing * 1.7 + t * 90 * side}deg) rotateY(${Math.sin(t * 9 + k) * 45}deg)`, opacity: t < .04 ? 0 : t > .86 ? (1 - t) / .14 : .95 });
      }
      i.animate(frames, { duration: 5200 + Math.random() * 1800, delay: 180 + k * 160, fill: 'both' }).onfinish = () => i.remove();
    }
  };

  const paint = () => {
    const out = section.classList.contains('out');
    hello.textContent = out ? `Goodnight${name ? `, ${name}` : ''}.` : 'Sleep on it.';
  };
  const add = (label, b, fn) => {
    const [x, y, w, h] = b;
    const el = document.createElement('button');
    el.type = 'button'; el.className = 'sc-hit'; el.style.cssText = pct(x, y, w, h);
    el.dataset.label = label; el.setAttribute('aria-label', label);
    el.addEventListener('click', (e) => fn(e, x + w / 2, y + h / 2));
    boxEl.append(el);
  };
  let pokes = 0, feathers = 0, stroked = 0;
  const lines = ['Shh. Still asleep.', 'Mm. Five more minutes.', 'Fog’s cleared. Nothing to keep watch for tonight.', 'If you’re still here, the form is just above. I’ll read it in the morning.'];
  // every fourth bother, one eye opens instead
  const says = [900, 170]; // beside its head, never over its face
  const bother = (e, move) => {
    if (owl?.peeking) return;
    pokes++; hush = performance.now() + 5000;
    if (owl && pokes % 4 === 0) {
      owl.peek(); sound.play('hoot', { x: e.clientX, gain: .3 });
      note(pokes === 4 ? 'I’m asleep. This is me, asleep.' : 'Still asleep.', ...says);
      return;
    }
    move();
    note(lines[Math.min(pokes - 1 - Math.floor(pokes / 4), lines.length - 1)], ...says);
  };

  add('The Keeper, asleep', [466, 110, 440, 420], (e) => {
    if (stroked > 60 && e.detail) { stroked = 0; return; } // the end of a stroke isn't a poke
    bother(e, () => {
      owl?.ruffle(); shed(2 + (feathers++ % 2));
      sound.play(owl ? 'ruffle' : 'hum', { x: e.clientX, gain: owl ? .8 : .25 });
    });
  });
  [['One ear', [556, 104, 86, 100]], ['The other ear', [794, 98, 88, 96]]].forEach(([label, b], i) => {
    if (owl) add(label, b, (e) => bother(e, () => { owl.ear(i); sound.play('ruffle', { x: e.clientX, gain: .22 }); }));
  });
  if (owl) {
    const at = (e) => { const r = boxEl.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * IW, (e.clientY - r.top) / r.height * IH]; };
    let down = null;
    stage.addEventListener('pointerdown', (e) => { stroked = 0; down = at(e); });
    addEventListener('pointermove', (e) => {
      if (!visible) return;
      const [x, y] = at(e);
      owl.lookAt(x, y);
      if (down && e.buttons) { stroked += Math.hypot(x - down[0], y - down[1]); down = [x, y]; }
      if (reduced) return;
      if (x > 440 && x < 940 && y > 90 && y < 620) owl.stroke(x, y); else owl.letGo();
    }, { passive: true });
    ['pointerup', 'pointercancel'].forEach((t) => addEventListener(t, () => { down = null; owl.letGo(); }));
  }
  add('Blanket', [470, 500, 430, 290], (e, cx, cy) => { sound.play('page', { x: e.clientX, gain: .6 }); note('Tucked in. The light stays on all night; your page does too.', cx, cy); });
  add('Lantern', [1028, 306, 130, 290], (e, cx, cy) => {
    section.classList.toggle('out');
    const out = section.classList.contains('out');
    sound.play(out ? 'clunk' : 'hum', { x: e.clientX, gain: .5 });
    paint();
    note(out ? 'Lantern down. Goodnight. See you in the morning.' : 'Lantern back up. Can’t sleep either?', cx, cy);
  });
})();
