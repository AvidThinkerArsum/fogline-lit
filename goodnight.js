/* Scene 9: goodnight.
   The Keeper asleep in its armchair at the very end of the page. Z's drift up now and then; click the
   owl for a few more. Turn the lantern down and the page says goodnight, by name if it has one. */
(() => {
  const section = document.getElementById('goodnight');
  if (!section) return;
  const stage = document.getElementById('gnStage');
  const boxEl = document.getElementById('gnBox');
  const bubble = document.getElementById('gnBubble');
  const zs = document.getElementById('gnZs');
  const hello = document.getElementById('gnHello');
  const sound = window.FogSound || { play() {} };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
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
    const sw = stage.clientWidth, bw = Math.min(bubble.offsetWidth, sw - 24), lft = px > sw * .6;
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
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(stage);
  if (!reduced) setInterval(() => { if (visible) { z(); z(700); } }, 4200);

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
  let pokes = 0;
  const lines = ['Shh. Still asleep.', 'Mm. Five more minutes.', 'Fog’s cleared. Nothing to keep watch for tonight.', 'If you’re still here, the form is just above. I’ll read it in the morning.'];
  add('The Keeper, asleep', [466, 110, 440, 420], (e, cx, cy) => {
    z(); z(300); z(650);
    sound.play('hum', { x: e.clientX, gain: .25 });
    note(lines[Math.min(pokes++, lines.length - 1)], cx, cy);
  });
  add('Blanket', [470, 500, 430, 290], (e, cx, cy) => { sound.play('page', { x: e.clientX, gain: .6 }); note('Tucked in. The light stays on all night; your page does too.', cx, cy); });
  add('Lantern', [1028, 306, 130, 290], (e, cx, cy) => {
    section.classList.toggle('out');
    const out = section.classList.contains('out');
    sound.play(out ? 'clunk' : 'hum', { x: e.clientX, gain: .5 });
    paint();
    note(out ? 'Lantern down. Goodnight. See you in the morning.' : 'Lantern back up. Can’t sleep either?', cx, cy);
  });
})();
