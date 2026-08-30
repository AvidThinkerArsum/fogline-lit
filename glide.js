/* Glides: a passage between two scenes that plays itself.
   A pass marked data-glide="seconds" isn't scrubbed by the scroll. The moment you scroll into it going down,
   the page carries you through it to where the next scene has landed, its headline in place; going up, it
   carries you back to the end of the scene before. While it plays, the wheel, touch and keys are held, so a
   pause halfway or a hard flick can't leave you between two scenes. Not on phones (the passages are off
   there) and not with reduced motion. */
(() => {
  const glides = [...document.querySelectorAll('.pass[data-glide]')];
  if (!glides.length) return;
  const off = () => document.documentElement.classList.contains('film-still') || document.documentElement.dataset.motion === 'off'
    || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ease = (u) => (u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const top = (el) => el.getBoundingClientRect().top + scrollY;
  const run = (el) => el.offsetHeight - innerHeight;
  const live = (el) => el.offsetHeight > 0 && getComputedStyle(el).display !== 'none';
  const progress = (el) => (scrollY - top(el)) / run(el);

  let busy = false;
  // a scene whose words fade before it leaves (data-glide-wait) catches the first push down itself, before the page moves at all,
  // so its passage never shows a frame before the words have gone
  const pushDown = () => {
    if (busy || off()) return false;
    const g = glides.find((el) => el.dataset.glideWait && live(el) && Math.abs(progress(el)) < .02);
    if (!g) return false;
    play(g, true);
    return true;
  };
  const hold = (e) => { if (busy) e.preventDefault(); };
  const KEYS = new Set([' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End']);
  addEventListener('wheel', (e) => { if (busy || (e.deltaY > 2 && pushDown())) e.preventDefault(); }, { passive: false });
  addEventListener('touchmove', hold, { passive: false });
  addEventListener('keydown', (e) => {
    if (busy && KEYS.has(e.key)) e.preventDefault();
    else if ((e.key === 'PageDown' || e.key === 'ArrowDown' || (e.key === ' ' && !e.shiftKey)) && !e.target.closest?.('input, textarea, select') && pushDown()) e.preventDefault();
  });

  // data-glide-wait: going down, the scene before it first lets its words fade (.leaving, for that many seconds),
  // held exactly where it is, and only then does the passage play
  const play = (el, down) => {
    const scene = el.previousElementSibling;
    const wait = down ? (+el.dataset.glideWait || 0) * 1000 : 0;
    busy = true;
    if (!down) scene?.classList.remove('leaving');
    if (wait && scene) {
      document.documentElement.style.scrollBehavior = 'auto';
      scrollTo(0, Math.max(0, top(el) - 1));
      scene.classList.add('leaving');
      setTimeout(() => glideTo(el, down), wait);
      return;
    }
    glideTo(el, down);
  };
  const glideTo = (el, down) => {
    // measured in the passage's own length, not in pixels, so a window resized halfway still lands in the right place
    const a = progress(el), b = down ? 1 : 0, past = down ? 2 : -2;
    const y = (e) => top(el) + run(el) * (a + (b - a) * e) + past * e;
    document.documentElement.classList.add('gliding');
    // the whole passage takes its seconds; from partway through, only its share of them
    const ms = Math.max(350, (+el.dataset.glide || 2) * 1000 * Math.min(1, Math.abs(b - a)));
    const t0 = performance.now();
    document.documentElement.style.scrollBehavior = 'auto';
    const step = (now) => {
      // the window went narrow on the way, and that layout has no passages: land at once
      const gone = !live(el), u = gone ? 1 : Math.min(1, (now - t0) / ms);
      if (gone) (down ? el.nextElementSibling : el.previousElementSibling)?.scrollIntoView({ behavior: 'instant' });
      else scrollTo(0, y(ease(u)));
      if (u < 1) return requestAnimationFrame(step);
      document.documentElement.style.scrollBehavior = '';
      document.documentElement.classList.remove('gliding');
      // landed: the scene gets a moment to itself (and a trackpad's flick dies away) before the wheel is yours again
      document.dispatchEvent(new CustomEvent('glided', { detail: { el, down } }));
      setTimeout(() => { busy = false; last = new Map(glides.map((g) => [g, progress(g)])); }, 1200);
    };
    requestAnimationFrame(step);
  };

  let last = new Map(glides.map((g) => [g, progress(g)]));
  addEventListener('scroll', () => {
    if (busy) return;
    glides.forEach((g) => {
      const before = last.get(g), p = progress(g);
      last.set(g, p);
      if (off() || !live(g)) return;
      if (p <= 0) g.previousElementSibling?.classList.remove('leaving');
      if (before < .02 && p >= .02 && p < 1) play(g, true);   // going down: on to the next scene
      else if (before > .98 && p <= .98 && p > 0) play(g, false);      // going up: back to the one before
    });
  }, { passive: true });
  addEventListener('resize', () => { last = new Map(glides.map((g) => [g, progress(g)])); });
})();
