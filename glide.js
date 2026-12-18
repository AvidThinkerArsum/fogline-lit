/* Glides: the moments between two scenes play themselves.
   The moment you scroll into one going down, the page carries you to where the next scene has landed, its words in
   place; going up, it carries you back to the end of the scene before. While it plays, the wheel, touch and keys are
   held, so a pause halfway or a hard flick can't leave you between two scenes. The scenes themselves (the beam's
   lines, Main Street's repairs, the cabinet's domes...) still move only as you scroll.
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

  /* from and to: [section, how far through it]. The numbers are where that scene's own words or camera leave off (index.html, street.js, cabinet.js) */
  const PARTS = [
    { name: 'lens', from: ['.pass-lens', 0], to: ['.pass-lens', .312], secs: 3.4 },   // into the lamp, up to the beam's first line
    { name: 'fog', from: ['.pass-lens', .855], to: ['.pass-lens', 1], secs: 2.8 },      // the last line, then the fog and Main Street in it
    { name: 'door', from: ['#street', .56], to: ['#cabinet', .12], secs: 4.4 },         // the café door opens, through it, into the cabinet's light
  ];
  const glides = [
    ...PARTS.map(({ name, from, to, secs }) => {
      const a = document.querySelector(from[0]), b = document.querySelector(to[0]);
      return a && b && { name, el: a, secs, wait: 0, live: () => wide.matches, a: () => at(a, from[1]), b: () => at(b, to[1]) };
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
  const mine = () => { input = performance.now(); };
  const KEYS = new Set([' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End']);
  addEventListener('wheel', (e) => { mine(); if (busy || (e.deltaY > 2 && pushDown())) e.preventDefault(); }, { passive: false });
  addEventListener('touchmove', (e) => { mine(); if (busy) e.preventDefault(); }, { passive: false });
  addEventListener('keydown', (e) => {
    if (!KEYS.has(e.key) || e.target.closest?.('input, textarea, select')) return;
    if (busy) { e.preventDefault(); return; }
    if (e.key === 'Home' || e.key === 'End') { input = -1e4; return; } // a jump, like a link
    if (e.key === ' ' && e.target.closest?.('button, a, [role="button"]')) return;
    mine();
    if ((e.key === 'PageDown' || e.key === 'ArrowDown' || (e.key === ' ' && !e.shiftKey)) && pushDown()) e.preventDefault();
  });
  addEventListener('click', () => { input = -1e4; }, true); // whatever a click scrolls to, it isn't a passage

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
      const gone = !g.live(), u = gone ? 1 : Math.min(1, (now - t0) / ms);
      if (gone && g.chain) (down ? g.el.nextElementSibling : g.el.previousElementSibling)?.scrollIntoView({ behavior: 'instant' });
      else scrollTo(0, y(ease(u)));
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
    for (const g of glides) {
      if (!g.live()) continue;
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
    play(g, true);
    return true;
  };
})();
