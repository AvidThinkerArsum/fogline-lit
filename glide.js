/* Glides: the moments between two scenes play themselves.
   The moment you scroll into one going down, the page carries you to where the next scene has landed, its words in
   place; going up, it carries you back to the end of the scene before. While it plays, the wheel, touch and keys are
   held, so a pause halfway or a hard flick can't leave you between two scenes. The scenes themselves (Main Street's
   repairs, the cabinet's domes...) still move only as you scroll. The one exception is the beam: going down, its four
   lines play too (see "the beam" below); going back up, they're scrolled.
   Two kinds:
   - a passage with nothing else in it: a .pass marked data-glide="seconds" plays from end to end;
   - a passage that is only part of a scene: listed in PARTS, from one point to another.
   Only your own scrolling starts one: a link or a numbered step that scrolls past goes straight through.
   Not on phones and not with reduced motion. */
(() => {
  const root = document.documentElement, wide = matchMedia('(min-width: 761px) and (min-aspect-ratio: 6/5)');
  const off = () => root.classList.contains('film-still') || root.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ease = (u) => (u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const top = (el) => el.getBoundingClientRect().top + scrollY;
  // a point in the page: how far through a pinned section you are there
  const at = (el, p) => top(el) + (el.offsetHeight - innerHeight) * p;

  /* back out of the lamp (0 → 1, from the first line up to the lighthouse). The line goes at once, and the camera then draws back at an
     even pace to the eye: the zoom is steepest near the lamp (scene.js), so an ordinary ease stalls, rushes the whole pull-back and crawls in */
  const back = (u) => {
    const A = .27, IN = .312, DIVE = .2; // the share of the time spent getting into the gold light, the first line's place, the end of the dive
    if (u < A) return (IN - DIVE) / IN * Math.pow(u / A, 1.35);
    const m = .5 + .5 * Math.cos(Math.PI * (u - A) / (1 - A));
    return 1 - DIVE / IN * Math.pow(m, 1 / 1.6);
  };

  /* from and to: [section, how far through it]. The numbers are where that scene's own words or camera leave off (index.html, street.js, cabinet.js) */
  const PARTS = [
    { name: 'lens', from: ['.pass-lens', 0], to: ['.pass-lens', .312], secs: 3.1, up: true, back },   // up only, going down is the beam's own: into the lamp, up to the beam's first line
    { name: 'fog', from: ['.pass-lens', .855], to: ['.pass-lens', 1], secs: 2.8, up: true },      // up only: the last line, then the fog and Main Street in it
    { name: 'door', from: ['#street', .56], to: ['#cabinet', .12], secs: 4.4 },         // the café door opens, through it, into the cabinet's light
  ];
  const glides = [
    ...PARTS.map(({ name, from, to, secs, up, back }) => {
      const a = document.querySelector(from[0]), b = document.querySelector(to[0]);
      return a && b && { name, el: a, secs, up, back, wait: 0, live: () => wide.matches, a: () => at(a, from[1]), b: () => at(b, to[1]) };
    }).filter(Boolean),
    ...[...document.querySelectorAll('.pass[data-glide]')].map((el) => ({
      name: el.id, el, secs: +el.dataset.glide || 2, wait: (+el.dataset.glideWait || 0) * 1000, chain: true,
      live: () => el.offsetHeight > 0, a: () => at(el, 0), b: () => at(el, 1),
    })),
  ];
  if (!glides.length) return;
  const edge = () => innerHeight * .03; // how far in you have to be before it takes over

  let busy = false, input = -1e4, lastY = scrollY;
  // a scene whose words fade before it leaves (data-glide-wait) catches the first push down itself, before the page moves at all,
  // so its passage never shows a frame before the words have gone
  const pushDown = () => {
    if (busy || off()) return false;
    const g = glides.find((q) => q.wait && q.live() && Math.abs(scrollY - q.a()) < edge());
    if (!g) return false;
    play(g, true);
    return true;
  };

  /* the beam, going down: one push plays the whole scene. Into the lamp, then each line writes itself, stays a second
     once it's written, and gives way to the next; after the last one, the fog and Main Street. While a line is up the
     camera keeps drifting a little, so the light never stops. Scrolling up (or following a link) stops it and hands the scroll back. */
  const beam = document.querySelector('.pass-lens');
  const LINES = [ // where each line is on screen (index.html): from, to, seconds to drift across, seconds it stays once written
    [.312, .39, 3.2, 1], [.47, .56, 3, 1.4], [.63, .715, 2.6, 1], [.78, .855, 2.6, 1.2],
  ];
  const words = beam ? [...beam.querySelectorAll('.pw')] : [];
  const written = (i) => !words[i]?.querySelector('.pw-word > span:not(.on)');
  let show = 0; // the next frame of the beam's show, 0 when it isn't playing
  const stopShow = () => {
    if (!show) return;
    cancelAnimationFrame(show); show = 0; busy = false; lastY = scrollY;
    root.style.scrollBehavior = ''; root.classList.remove('gliding');
  };
  const playBeam = () => {
    let p = Math.max(0, (scrollY - at(beam, 0)) / (at(beam, 1) - at(beam, 0))), last = performance.now(), move = null, since = 0, up = 0;
    let line = LINES.findIndex(([, to]) => p < to - .001);
    if (line < 0) line = LINES.length;
    const go = (to, secs) => { move = { from: p, to, ms: secs * 1000, t: 0 }; };
    const next = () => { // on to the line's place, or out to Main Street
      since = up = 0;
      if (line >= LINES.length) go(1, Math.max(.35, 2.8 * Math.min(1, (1 - p) / .145)));
      else if (p < LINES[line][0]) go(LINES[line][0], line ? .9 : Math.max(.35, 3.4 * (1 - p / .312)));
    };
    busy = true;
    root.classList.add('gliding');
    root.style.scrollBehavior = 'auto';
    next();
    const step = (now) => {
      if (!wide.matches || off()) return stopShow(); // the window went narrow: the scroll is yours again, right there
      const dt = Math.min(100, Math.max(0, now - last)); last = now;
      if (move) {
        move.t += dt;
        const u = Math.max(0, Math.min(1, move.t / move.ms));
        p = move.from + (move.to - move.from) * ease(u);
        if (u >= 1) move = null;
      } else if (line < LINES.length) {
        const [from, to, secs, stay] = LINES[line];
        p = Math.min(to, p + (to - from) * dt / 1000 / secs);
        up += dt; if (written(line)) since += dt;
        if (since >= stay * 1000 || up > 8000) { line++; next(); }
      }
      scrollTo(0, at(beam, p) + (p >= 1 ? 2 : 0));
      if (p < 1) { show = requestAnimationFrame(step); return; }
      show = 0;
      root.style.scrollBehavior = '';
      root.classList.remove('gliding');
      document.dispatchEvent(new CustomEvent('glided', { detail: { el: beam, name: 'fog', down: true } }));
      setTimeout(() => { busy = false; lastY = scrollY; }, 1200);
    };
    show = requestAnimationFrame(step);
  };

  const mine = () => { input = performance.now(); };
  const KEYS = new Set([' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End']);
  addEventListener('wheel', (e) => { mine(); if (show && e.deltaY < -4) stopShow(); if (busy || (e.deltaY > 2 && pushDown())) e.preventDefault(); }, { passive: false });
  let finger = 0;
  addEventListener('touchstart', (e) => { finger = e.touches[0].clientY; }, { passive: true });
  addEventListener('touchmove', (e) => { mine(); if (show && e.touches[0].clientY - finger > 24) stopShow(); if (busy) e.preventDefault(); }, { passive: false });
  addEventListener('keydown', (e) => {
    if (!KEYS.has(e.key) || e.target.closest?.('input, textarea, select')) return;
    if (show && ['PageUp', 'ArrowUp', 'Home', 'End'].includes(e.key)) stopShow();
    if (busy) { e.preventDefault(); return; }
    if (e.key === 'Home' || e.key === 'End') { input = -1e4; return; } // a jump, like a link
    if (e.key === ' ' && e.target.closest?.('button, a, [role="button"]')) return;
    mine();
    if ((e.key === 'PageDown' || e.key === 'ArrowDown' || (e.key === ' ' && !e.shiftKey)) && pushDown()) e.preventDefault();
  });
  addEventListener('click', (e) => { input = -1e4; if (e.target.closest?.('a[href]')) stopShow(); }, true); // whatever a click scrolls to, it isn't a passage

  // data-glide-wait: going down, the scene before it first lets its words fade (.leaving, for that many seconds),
  // held exactly where it is, and only then does the passage play
  const play = (g, down) => {
    const scene = g.chain ? g.el.previousElementSibling : null;
    busy = true;
    if (!down) scene?.classList.remove('leaving');
    if (down && g.wait && scene) {
      root.style.scrollBehavior = 'auto';
      scrollTo(0, Math.max(0, g.a() - 1));
      scene.classList.add('leaving');
      setTimeout(() => glideTo(g, down), g.wait);
      return;
    }
    glideTo(g, down);
  };
  const glideTo = (g, down) => {
    // measured in the passage's own length, not in pixels, so a window resized halfway still lands in the right place
    const from = (scrollY - g.a()) / (g.b() - g.a()), to = down ? 1 : 0, past = down ? 2 : -2;
    const y = (e) => g.a() + (g.b() - g.a()) * (from + (to - from) * e) + past * e;
    root.classList.add('gliding');
    // the whole passage takes its seconds; from partway through, only its share of them
    const ms = Math.max(350, g.secs * 1000 * Math.min(1, Math.abs(to - from)));
    const t0 = performance.now();
    root.style.scrollBehavior = 'auto';
    const step = (now) => {
      // the window went narrow on the way, where nothing glides: land at once
      const gone = !g.live(), u = gone ? 1 : Math.max(0, Math.min(1, (now - t0) / ms)); // a frame can be stamped a hair before the glide began
      if (gone && g.chain) (down ? g.el.nextElementSibling : g.el.previousElementSibling)?.scrollIntoView({ behavior: 'instant' });
      else scrollTo(0, y(!down && g.back ? g.back(u) : ease(u)));
      if (u < 1) return requestAnimationFrame(step);
      root.style.scrollBehavior = '';
      root.classList.remove('gliding');
      // landed: the scene gets a moment to itself (and a trackpad's flick dies away) before the wheel is yours again
      document.dispatchEvent(new CustomEvent('glided', { detail: { el: g.el, name: g.name, down } }));
      setTimeout(() => { busy = false; lastY = scrollY; }, 1200);
    };
    requestAnimationFrame(step);
  };

  addEventListener('scroll', () => {
    if (busy) return;
    const y = scrollY, dy = y - lastY; lastY = y;
    if (off()) return;
    const yours = performance.now() - input < 700;
    if (yours && dy > 0 && beam && wide.matches && y >= at(beam, 0) + edge() && y <= at(beam, 1) - edge()) { playBeam(); return; }
    for (const g of glides) {
      if (!g.live() || (g.up && dy > 0)) continue;
      const a = g.a();
      if (g.chain && y <= a) g.el.previousElementSibling?.classList.remove('leaving');
      // anywhere inside it, the way you're scrolling is the way it goes
      if (yours && dy && y >= a + edge() && y <= g.b() - edge()) { play(g, dy > 0); return; }
    }
  }, { passive: true });
  addEventListener('resize', () => { lastY = scrollY; });

  // for a door you can click: play a passage by name. False if it can't play here
  window.FogGlide = (name) => {
    const g = glides.find((q) => q.name === name);
    if (!g || busy || off() || !g.live()) return false;
    if (g.el === beam) playBeam(); else play(g, true);
    return true;
  };
})();
