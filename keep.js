/* Keep: a resized window stays on the scene you were reading.
   Every scene's length follows the size of the window, but the browser only remembers how many pixels down
   the page you are, so after a resize the same number of pixels can be another scene. While you scroll,
   this notes which scene you're in and how far through it; when the window changes size, it puts you back
   there. Loaded before glide.js, so a glide never mistakes the correction for a scroll. */
(() => {
  const root = document.documentElement;
  const hero = document.querySelector('.chap-hero');
  // in page order. The hero sticks to the screen, so its wrapper stands in for it
  const parts = [hero, ...document.querySelectorAll('.chap-hero > .pass, #main > section, #goodnight, .footer')].filter(Boolean);
  if (parts.length < 2) return;
  const narrow = () => innerWidth <= 760 || innerWidth / innerHeight < 1.2; // the same line the styles draw (6/5)
  const end = () => root.scrollHeight - innerHeight;
  // where each part starts, in page pixels; null for one this layout leaves out (phones have no passages)
  const starts = () => parts.map((el) => (el.offsetHeight ? el.getBoundingClientRect().top + scrollY : null));
  const nextStart = (s, i) => { for (let j = i + 1; j < s.length; j++) if (s[j] !== null) return s[j]; return root.scrollHeight; };
  const partAt = (s, y) => { let i = 0; s.forEach((t, j) => { if (t !== null && t <= y + 1) i = j; }); return i; };

  let place = null, w = 0, h = 0, until = 0, raf = 0, put = 0;
  const note = () => {
    // a scroll caused by the resize itself, or by putting the page back, isn't the reader moving; a flick still coasting is
    if (w && (innerWidth !== w || innerHeight !== h)) return;
    if (raf && Math.abs(scrollY - put) <= 1) return;
    w = innerWidth; h = innerHeight;
    const s = starts(), y = scrollY, i = partAt(s, y), len = nextStart(s, i) - s[i];
    place = { s, i, f: len > 1 ? (y - s[i]) / len : 0, bottom: y > 2 && y >= end() - 2, narrow: narrow(), mid: partAt(s, y + innerHeight / 2) };
  };
  const target = (s) => {
    if (place.bottom) return end();
    let { i, f } = place;
    // from the stacked layout to the wide one, the scene filling the screen is the one that counts, not the last sliver of the one above
    if (place.narrow && !narrow() && place.mid !== i) { i = place.mid; f = 0; }
    if (s[i] === null) { // a passage this layout doesn't have: the scene on whichever side of it was nearer
      const step = f < .5 ? -1 : 1;
      while (s[i] === null && i + step >= 0 && i + step < s.length) i += step;
      f = 0;
    }
    return Math.min(end(), s[i] + f * (nextStart(s, i) - s[i]));
  };
  const putBack = () => { moveBack(); w = innerWidth; h = innerHeight; put = scrollY; };
  const moveBack = () => {
    const s = starts();
    // nothing moved (a phone's address bar sliding away also counts as a resize): leave the scroll alone
    if (s.every((t, i) => (t === null) === (place.s[i] === null) && (t === null || Math.abs(t - place.s[i]) < 1)) && !place.bottom) return;
    const y = target(s);
    if (Math.abs(y - scrollY) > .5) scrollTo({ top: y, behavior: 'instant' });
  };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; w = innerWidth; h = innerHeight; note(); };
  // scenes that size themselves in code settle a few frames after the window does
  const settle = (now) => {
    if (root.classList.contains('gliding')) return stop(); // a glide finds its own way (glide.js)
    putBack();
    if (now < until) raf = requestAnimationFrame(settle); else stop();
  };
  addEventListener('resize', () => {
    if (!place || (innerWidth === w && innerHeight === h && !raf)) return;
    if (root.classList.contains('gliding')) return stop();
    putBack();
    until = performance.now() + 250;
    if (!raf) raf = requestAnimationFrame(settle);
  });
  // the reader's own scroll always wins
  ['wheel', 'touchmove', 'keydown'].forEach((t) => addEventListener(t, () => { if (raf) stop(); }, { passive: true }));
  addEventListener('scroll', note, { passive: true });
  addEventListener('load', note);
  note();
})();
