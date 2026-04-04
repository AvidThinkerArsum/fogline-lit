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
})();
