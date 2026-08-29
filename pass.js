/* Passes: the camera moves between chapters.
   A .pass is a tall stretch of page whose .pass-pin sticks to the screen while you scroll through it.
   Scroll progress p (0 → 1) drives every layer inside it from keyframes in data-k:
     picture layers (.pl): "t zoom follow opacity [x y]"
        zoom is about the picture point (data-fx, data-fy); follow 0 → 1 slides that point toward the
        middle of the screen. A picture never shows its edge: the move is clamped so it always covers
        the screen. x and y (optional) slide the whole layer by that share of the screen, for pans.
     everything else:      "t scale opacity [x y]"
   A flying layer (.pfly) can start and end on a point of a picture: data-a / data-b = "layer x y width"
   (the picture layer's number in the pass, and a spot and width in picture pixels). In its keyframes the
   letters A and B stand for that spot's scale and position, so it lands exactly on any screen shape.
   Text in a .pw line is written by light: once the scroll reaches the first progress point in data-w,
   the whole line writes itself out at its own pace (with the typing sound), however far you scroll.
   Scroll back above that point and the line is unwritten, ready to write again.
   Each pass also says where it is: a "pass" event on the section with the progress as detail.
   Scrolling back up plays the same move in reverse. With reduced motion a pass is one still card. */
(() => {
  const IW = 1536, IH = 1024;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'off';
  const ease = (u) => u * u * (3 - 2 * u);
  const parse = (s) => s.split(',').map((f) => f.trim().split(/\s+/).map((v) => (isNaN(+v) ? v : +v)));
  // value of keyframe column c at progress p (zoom columns blend in log space so a push feels even)
  const at = (k, p, c, log, def = 0) => {
    const v = (row) => (row[c] === undefined ? def : row[c]);
    if (p <= k[0][0]) return v(k[0]);
    for (let i = 1; i < k.length; i++) {
      if (p <= k[i][0]) {
        const a = v(k[i - 1]), b = v(k[i]), u = ease((p - k[i - 1][0]) / (k[i][0] - k[i - 1][0] || 1));
        return log ? Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * u) : a + (b - a) * u;
      }
    }
    return v(k[k.length - 1]);
  };
  const narrow = () => innerWidth <= 760 || innerWidth / innerHeight < 1.2;

  // letters that light up: each word stays whole so lines still wrap between words
  const splitWrite = (el) => {
    const [a, b] = el.dataset.w.split(/\s+/).map(Number);
    const text = el.textContent.trim().replace(/\s+/g, ' ');
    el.textContent = '';
    el.setAttribute('aria-label', text);
    const chars = [];
    text.split(' ').forEach((word, wi, all) => {
      const w = document.createElement('span'); w.className = 'pw-word'; w.setAttribute('aria-hidden', 'true');
      [...word].forEach((ch) => { const s = document.createElement('span'); s.textContent = ch; w.append(s); chars.push(s); });
      el.append(w);
      if (wi < all.length - 1) el.append(' ');
    });
    return { el, a, b, chars, lit: 0, timer: 0 };
  };

  const passes = [...document.querySelectorAll('.pass')].map((sec) => {
    const pin = sec.querySelector('.pass-pin');
    const layers = [...sec.querySelectorAll('[data-k]')].map((el) => ({
      el, k: parse(el.dataset.k), pic: el.classList.contains('pl'),
      fx: +(el.dataset.fx || IW / 2), fy: +(el.dataset.fy || IH / 2), ax: +(el.dataset.ax || .5), ay: +(el.dataset.ay || .5),
      // a layer can have its own keyframes on phones
      kn: el.dataset.kn ? parse(el.dataset.kn) : null,
    }));
    const writes = [...sec.querySelectorAll('.pw[data-w]')].map(splitWrite);
    return { sec, pin, layers, writes, box: null, loaded: false, last: -1 };
  });
  if (!passes.length) return;

  const load = (P) => {
    if (P.loaded) return; P.loaded = true;
    P.layers.forEach((L) => {
      if (!L.pic || L.el.querySelector('img')) return;
      const im = new Image(); im.alt = ''; im.decoding = 'async';
      im.src = innerWidth <= 760 && L.el.dataset.small ? L.el.dataset.small : L.el.dataset.img;
      L.el.append(im);
      im.decode?.().catch(() => {}); // decode now, so a picture is ready the moment the camera reaches it
    });
  };

  const layout = (P) => {
    const vw = P.pin.clientWidth, vh = P.pin.clientHeight;
    const W = Math.max(vw, vh * IW / IH), H = W * IH / IW;
    const n = narrow();
    P.box = { vw, vh, W, H };
    const pics = P.layers.filter((L) => L.pic);
    // where a picture point sits on screen, with that picture at rest
    const spot = (L, attr) => {
      const [i, x, y, w] = L.el.dataset[attr].split(/\s+/).map(Number), Q = pics[i];
      const ax = n && Q.el.dataset.nax ? +Q.el.dataset.nax : Q.ax, ay = n && Q.el.dataset.nay ? +Q.el.dataset.nay : Q.ay;
      const sx = (vw - W) * ax + x / IW * W, sy = (vh - H) * ay + y / IH * H;
      return { s: w / IW * W / (L.el.offsetWidth || 1), x: (sx - vw / 2) / vw * 100, y: (sy - vh / 2) / vh * 100 };
    };
    P.layers.forEach((L) => {
      L.kk = n && L.kn ? L.kn : L.k;
      if (L.el.dataset.a) {
        const A = spot(L, 'a'), B = L.el.dataset.b ? spot(L, 'b') : A, cols = ['t', 's', 'o', 'x', 'y'];
        L.kk = L.kk.map((row) => row.map((v, c) => (v === 'A' ? A : v === 'B' ? B : null)?.[cols[c]] ?? v));
      }
      if (!L.pic) return;
      const ax = n && L.el.dataset.nax ? +L.el.dataset.nax : L.ax, ay = n && L.el.dataset.nay ? +L.el.dataset.nay : L.ay;
      L.left = (vw - W) * ax; L.top = (vh - H) * ay;
      L.ox = L.fx / IW * W; L.oy = L.fy / IH * H;
      Object.assign(L.el.style, { width: W + 'px', height: H + 'px', left: L.left + 'px', top: L.top + 'px', transformOrigin: `${L.ox}px ${L.oy}px` });
    });
    P.last = -1;
  };

  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  // a line writes itself once started: a letter every ~42 ms (2.4 s at most), the typing sound for the same time
  const write = (Wr) => {
    const n = Wr.chars.length;
    if (Wr.timer || Wr.lit >= n) return;
    const step = Math.min(42, 2400 / n);
    const snd = window.FogSound;
    if (Wr.el.dataset.sound) snd?.play(Wr.el.dataset.sound, { gain: .9 });
    snd?.play('typing', { gain: .8, dur: (n - Wr.lit) * step / 1000 });
    Wr.el.classList.add('writing');
    Wr.timer = setInterval(() => {
      Wr.chars[Wr.lit++].classList.add('on');
      if (Wr.lit >= n) { clearInterval(Wr.timer); Wr.timer = 0; Wr.el.classList.remove('writing'); }
    }, step);
  };
  const unwrite = (Wr) => {
    clearInterval(Wr.timer); Wr.timer = 0;
    Wr.chars.forEach((c) => c.classList.remove('on'));
    Wr.lit = 0; Wr.el.classList.remove('writing');
  };
  const paint = (P, p) => {
    if (Math.abs(p - P.last) < .0003) return; P.last = p;
    const { vw, vh, W, H } = P.box;
    P.layers.forEach((L) => {
      const k = L.kk || L.k;
      let o;
      if (L.pic) {
        const z = at(k, p, 1, true), f = at(k, p, 2); o = at(k, p, 3);
        const tx = at(k, p, 4) * vw, ty = at(k, p, 5) * vh;
        let dx = (vw / 2 - (L.left + L.ox)) * f, dy = (vh / 2 - (L.top + L.oy)) * f;
        // keep the picture over the whole screen: its scaled edges may not come inside the frame
        const x0 = L.left + L.ox * (1 - z), y0 = L.top + L.oy * (1 - z);
        dx = clamp(dx, vw - (x0 + W * z), -x0);
        dy = clamp(dy, vh - (y0 + H * z), -y0);
        if (o > .001) L.el.style.transform = `translate3d(${(dx + tx).toFixed(1)}px,${(dy + ty).toFixed(1)}px,0) scale(${z.toFixed(4)})`;
      } else {
        const s = at(k, p, 1, false, 1); o = at(k, p, 2, false, 1);
        const tx = at(k, p, 3) * vw / 100, ty = at(k, p, 4) * vh / 100, r = at(k, p, 5);
        if (o > .001) L.el.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${s.toFixed(4)})${r ? ` rotate(${r.toFixed(1)}deg)` : ''}`;
      }
      L.el.style.opacity = o.toFixed(3);
      L.el.style.visibility = o > .001 ? 'visible' : 'hidden';
    });
    P.writes.forEach((Wr) => {
      if (p > Wr.a) write(Wr);
      else if (p < Wr.a - .004 && (Wr.lit || Wr.timer)) unwrite(Wr);
    });
    P.sec.style.setProperty('--p', p.toFixed(4));
    P.sec.dispatchEvent(new CustomEvent('pass', { detail: p }));
  };

  // a scene that starts underneath a pass shows its words once that pass has finished and faded away
  const arrivals = [...document.querySelectorAll('.film-next')].map((el) => {
    let prev = el.previousElementSibling;
    if (prev && !prev.classList.contains('pass')) prev = prev.lastElementChild;
    return { el, prev };
  });
  const arrive = () => arrivals.forEach(({ el, prev }) => {
    // data-arrive: how far through the pass in front of it (0–1) its words come in; by default, once that pass is over
    const r = prev?.getBoundingClientRect(), at = +el.dataset.arrive || 0;
    const p = r && at && prev.classList.contains('pass') ? -r.top / Math.max(1, r.height - innerHeight) : 0;
    const here = narrow() || !prev || (at ? p >= at : r.bottom <= innerHeight + 2);
    el.classList.toggle('here', here);
  });

  if (reduced) {
    document.documentElement.classList.add('film-still');
    arrivals.forEach(({ el }) => el.classList.add('here'));
    // one calm card per pass: the words, no camera
    passes.forEach((P) => {
      P.sec.classList.add('still'); load(P);
      P.writes.forEach((Wr) => Wr.chars.forEach((c) => c.classList.add('on')));
    });
    return;
  }

  const io = new IntersectionObserver((es) => es.forEach((e) => {
    const P = passes.find((q) => q.sec === e.target);
    if (e.isIntersecting) { load(P); if (!P.box) layout(P); }
  }), { rootMargin: '150% 0px' });
  passes.forEach((P) => io.observe(P.sec));

  // the camera has weight: it follows the scroll with a little drag instead of jumping with every flick
  let raf = 0, lastT = 0;
  const DRAG = .17; // seconds for the camera to cover most of the way to where the scroll is
  const tick = (now = performance.now()) => {
    raf = 0;
    const dt = Math.min(.1, (now - (lastT || now)) / 1000); lastT = now;
    const a = dt ? 1 - Math.exp(-dt / DRAG) : 1;
    const vh = innerHeight;
    let moving = false;
    passes.forEach((P) => {
      const r = P.sec.getBoundingClientRect();
      const run = r.height - P.pin.clientHeight;
      const target = Math.min(1, Math.max(0, -r.top / (run || 1)));
      if (r.bottom < -vh || r.top > vh * 2) { P.cur = target; return; }
      if (!P.box) { load(P); layout(P); }
      if (P.cur == null) P.cur = target;
      P.cur += (target - P.cur) * a;
      if (Math.abs(target - P.cur) < .0004) P.cur = target; else moving = true;
      paint(P, P.cur);
    });
    arrive();
    if (moving) ask(); else lastT = 0;
  };
  const ask = () => { if (!raf) raf = requestAnimationFrame(tick); };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', () => { passes.forEach((P) => P.box && layout(P)); ask(); });
  window.FogPass = { refresh: () => { passes.forEach((P) => P.box && layout(P)); ask(); } };
  tick();
})();
