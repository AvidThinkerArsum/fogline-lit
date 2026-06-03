/* Passes: the camera moves between chapters.
   A .pass is a tall stretch of page whose .pass-pin sticks to the screen while you scroll through it.
   Scroll progress p (0 → 1) drives every layer inside it from keyframes in data-k:
     picture layers (.pl): "t zoom follow opacity, …"
        zoom is about the picture point (data-fx, data-fy); follow 0 → 1 slides that point to the
        middle of the screen, so a dive always lands centred whatever the screen shape.
     everything else:      "t scale opacity, …"
   Scrolling back up plays the same move in reverse. With reduced motion a pass is one still card. */
(() => {
  const IW = 1536, IH = 1024;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'off';
  const ease = (u) => u * u * (3 - 2 * u);
  const parse = (s) => s.split(',').map((f) => f.trim().split(/\s+/).map(Number));
  // value of keyframe column c at progress p (zoom columns blend in log space so a push feels even)
  const at = (k, p, c, log) => {
    if (p <= k[0][0]) return k[0][c];
    for (let i = 1; i < k.length; i++) {
      if (p <= k[i][0]) {
        const a = k[i - 1], b = k[i], u = ease((p - a[0]) / (b[0] - a[0] || 1));
        return log ? Math.exp(Math.log(a[c]) + (Math.log(b[c]) - Math.log(a[c])) * u) : a[c] + (b[c] - a[c]) * u;
      }
    }
    return k[k.length - 1][c];
  };

  const passes = [...document.querySelectorAll('.pass')].map((sec) => {
    const pin = sec.querySelector('.pass-pin');
    const layers = [...sec.querySelectorAll('[data-k]')].map((el) => {
      const L = { el, k: parse(el.dataset.k), pic: el.classList.contains('pl'),
        fx: +(el.dataset.fx || IW / 2), fy: +(el.dataset.fy || IH / 2), ax: +(el.dataset.ax || .5), ay: +(el.dataset.ay || .5) };
      return L;
    });
    return { sec, pin, layers, box: null, loaded: false, last: -1 };
  });
  if (!passes.length) return;

  const load = (P) => {
    if (P.loaded) return; P.loaded = true;
    P.layers.forEach((L) => {
      if (!L.pic) return;
      const im = new Image(); im.alt = ''; im.decoding = 'async';
      im.src = innerWidth <= 760 && L.el.dataset.small ? L.el.dataset.small : L.el.dataset.img;
      L.el.append(im);
    });
  };

  const layout = (P) => {
    const vw = P.pin.clientWidth, vh = P.pin.clientHeight;
    const W = Math.max(vw, vh * IW / IH), H = W * IH / IW;
    P.box = { vw, vh, W, H };
    P.layers.forEach((L) => {
      if (!L.pic) return;
      L.left = (vw - W) * L.ax; L.top = (vh - H) * L.ay;
      L.ox = L.fx / IW * W; L.oy = L.fy / IH * H;
      Object.assign(L.el.style, { width: W + 'px', height: H + 'px', left: L.left + 'px', top: L.top + 'px', transformOrigin: `${L.ox}px ${L.oy}px` });
    });
    P.last = -1;
  };

  const paint = (P, p) => {
    if (Math.abs(p - P.last) < .0005) return; P.last = p;
    const { vw, vh } = P.box;
    P.layers.forEach((L) => {
      let o;
      if (L.pic) {
        const z = at(L.k, p, 1, true), f = at(L.k, p, 2); o = at(L.k, p, 3);
        const dx = (vw / 2 - (L.left + L.ox)) * f, dy = (vh / 2 - (L.top + L.oy)) * f;
        if (o > .001) L.el.style.transform = `translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0) scale(${z.toFixed(4)})`;
      } else {
        const s = at(L.k, p, 1); o = at(L.k, p, 2);
        if (o > .001) L.el.style.transform = `scale(${s.toFixed(4)})`;
      }
      L.el.style.opacity = o.toFixed(3);
      L.el.style.visibility = o > .001 ? 'visible' : 'hidden';
    });
    P.sec.style.setProperty('--p', p.toFixed(4));
  };

  if (reduced) {
    // one calm card per pass: the words, no camera
    passes.forEach((P) => { P.sec.classList.add('still'); load(P); });
    return;
  }

  const io = new IntersectionObserver((es) => es.forEach((e) => {
    const P = passes.find((q) => q.sec === e.target);
    if (e.isIntersecting) { load(P); if (!P.box) layout(P); }
  }), { rootMargin: '150% 0px' });
  passes.forEach((P) => io.observe(P.sec));

  let raf = 0;
  const tick = () => {
    raf = 0;
    const vh = innerHeight;
    passes.forEach((P) => {
      const r = P.sec.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) return;
      if (!P.box) { load(P); layout(P); }
      const run = r.height - P.pin.clientHeight;
      paint(P, Math.min(1, Math.max(0, -r.top / (run || 1))));
    });
  };
  const ask = () => { if (!raf) raf = requestAnimationFrame(tick); };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', () => { passes.forEach((P) => P.box && layout(P)); ask(); });
  tick();
})();
