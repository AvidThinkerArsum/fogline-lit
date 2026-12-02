/* Fog for any scene: soft puffs that drift across a picture, which the visitor can wipe away
   and which slowly fill back in. Puffs live in the picture's own coordinates, so the fog stays
   attached to the scene however the picture is cropped.

   const fog = Fog(stage, { iw: 1536, ih: 1024, bands: [...] });
   fog.wipe(x, y, r)       clear a patch (stage pixels)
   fog.density(v, secs)    ease the whole fog to v (0 = gone, 1 = as set, 1.6 = thick)
   fog.clearMask()         forget every wipe at once (the fog rolls back in) */
(() => {
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'off';

  const puffSprite = (seed, rgb) => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    let s = seed * 9301 + 49297; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 14; i++) {
      const x = 60 + rnd() * 136, y = 80 + rnd() * 96, r = 40 + rnd() * 70;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(${rgb},.2)`); gr.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    return c;
  };

  window.Fog = (stage, opts = {}) => {
    const iw = opts.iw || 1536, ih = opts.ih || 1024;
    const boxEl = opts.box || stage.querySelector('.stage-box');
    const canvas = document.createElement('canvas');
    canvas.className = 'fog'; canvas.setAttribute('aria-hidden', 'true');
    (opts.before ? stage.insertBefore(canvas, opts.before) : stage.append(canvas));
    const ctx = canvas.getContext('2d');
    const mask = document.createElement('canvas'), mctx = mask.getContext('2d');
    const sprites = [1, 2, 3, 4].map((n) => puffSprite(n, opts.color || '178,194,206'));
    const bands = opts.bands || [{ n: 22, y: [640, 1020], w: [420, 940], a: [.45, .9], v: [8, 18] }, { n: 12, y: [380, 640], w: [420, 840], a: [.25, .55], v: [5, 15] }];
    const R = (a) => a[0] + Math.random() * (a[1] - a[0]);
    const puffs = bands.flatMap((b) => Array.from({ length: b.n }, (_, i) => ({ x: Math.random() * (iw + 460) - 230, y: R(b.y), w: R(b.w), a: R(b.a), v: R(b.v), sp: sprites[i % 4] })));

    const res = innerWidth < 760 ? .45 : .5;
    let W = 2, H = 2, box = { x: 0, y: 0, s: 1 }, dens = 1, densTo = 1, densRate = 1, pointer = null, lastP = null, gust = 0;
    const measure = () => {
      const sr = stage.getBoundingClientRect(), br = boxEl.getBoundingClientRect();
      box = { x: br.left - sr.left, y: br.top - sr.top, s: br.width / iw };
      W = Math.max(2, Math.round(sr.width * res)); H = Math.max(2, Math.round(sr.height * res));
      canvas.width = mask.width = W; canvas.height = mask.height = H;
    };
    const wipe = (x, y, r, a = .5) => {
      x *= res; y *= res; r *= res;
      const g = mctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      mctx.fillStyle = g; mctx.beginPath(); mctx.arc(x, y, r, 0, 7); mctx.fill();
    };
    const regrow = opts.regrow ?? .2;
    const draw = (dt, now) => {
      ctx.clearRect(0, 0, W, H);
      const s = box.s * res, ox = box.x * res, oy = box.y * res, speed = 1 + gust * 7;
      gust = Math.max(0, gust - dt * .45);
      dens += (densTo - dens) * Math.min(1, dt * densRate);
      for (const p of puffs) {
        p.x -= p.v * speed * dt;
        if (p.x + p.w < -200) p.x = iw + 100 + Math.random() * 300;
        ctx.globalAlpha = Math.min(1, p.a * dens);
        ctx.drawImage(p.sp, ox + p.x * s, oy + (p.y - p.w * .35) * s, p.w * s, p.w * .7 * s);
      }
      if (dens > 1.05) { // thick fog: a flat veil on top of the puffs
        ctx.globalAlpha = Math.min(.75, (dens - 1) * .9); ctx.fillStyle = 'rgb(150,166,178)'; ctx.fillRect(0, 0, W, H);
      }
      ctx.globalAlpha = 1;
      if (pointer && opts.wipeable !== false) {
        const px = pointer.x, py = pointer.y;
        if (lastP) {
          const d = Math.hypot(px - lastP.x, py - lastP.y), n = Math.min(12, Math.ceil(d / 16));
          for (let i = 1; i <= n; i++) wipe(lastP.x + (px - lastP.x) * i / n, lastP.y + (py - lastP.y) * i / n, opts.brush || 70, .16);
        }
        lastP = { x: px, y: py };
      }
      mctx.globalCompositeOperation = 'destination-out';
      mctx.fillStyle = `rgba(0,0,0,${Math.min(.05, dt * regrow)})`; mctx.fillRect(0, 0, W, H);
      mctx.globalCompositeOperation = 'source-over';
      ctx.globalCompositeOperation = 'destination-out'; ctx.drawImage(mask, 0, 0); ctx.globalCompositeOperation = 'source-over';
      opts.onFrame?.(ctx, dt, now, { s, ox, oy, res });
    };

    let raf = 0, last = 0, visible = false;
    const still = reduced();
    const frame = (now) => {
      raf = 0;
      const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
      draw(still ? .016 : dt, now);
      if (visible && !still) raf = requestAnimationFrame(frame);
    };
    const start = () => { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } };
    const onMove = (e) => {
      const r = stage.getBoundingClientRect();
      pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
      if (still) { wipe(pointer.x, pointer.y, 80, .7); start(); }
    };
    stage.addEventListener('pointermove', onMove, { passive: true });
    stage.addEventListener('pointerdown', onMove, { passive: true });
    stage.addEventListener('pointerleave', () => { pointer = null; lastP = null; });
    measure();
    new ResizeObserver(() => { measure(); start(); }).observe(stage);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }).observe(stage);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && visible) start(); });

    return {
      canvas, wipe: (x, y, r, a) => { wipe(x, y, r, a); start(); },
      // picture coordinates -> stage pixels
      at: (ix, iy) => ({ x: box.x + ix * box.s, y: box.y + iy * box.s }),
      density(v, secs = 1) { densTo = v; densRate = secs > 0 ? 3 / secs : 60; if (still) dens = v; start(); },
      clearMask() { mctx.clearRect(0, 0, W, H); start(); },
      gust() { gust = 1; },
      measure,
    };
  };
})();
