/* Scene 9: opening day.
   The same street on a bright spring morning. A red ribbon is tied across your shop's door and a line of
   townspeople waits outside. Cut the ribbon (it waits for you) and the door swings open, and the line
   starts filing in, one at a time, while more join at the back. Petals fall from the cherry trees all the
   time; click a tree for a flurry.
   The people and the door are the picture's own: a second picture of the same street with nobody waiting
   and the door open (opening-day-open.webp) shows where they were, and each figure is cut out of the first
   picture by comparing the two, so it can shuffle forward and go in. */
(() => {
  const section = document.getElementById('opening');
  if (!section) return;
  const stage = document.getElementById('onStage');
  const boxEl = document.getElementById('onBox');
  const bubble = document.getElementById('onBubble');
  const canvas = document.getElementById('onWalk');
  const count = document.getElementById('onCount');
  const sound = window.FogSound || { play() {} };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const still = () => reduced || document.documentElement.dataset.motion === 'off';
  const IW = 1536, IH = 1024;
  const pct = (x, y, w, h) => `left:${x / IW * 100}%;top:${y / IH * 100}%;width:${w / IW * 100}%;height:${h / IH * 100}%`;
  const esc = (v) => v.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const ease = (u) => u * u * (3 - 2 * u);
  let name = '';
  try { name = (localStorage.getItem('fogline-name') || '').trim(); } catch (e) {}
  const paintName = () => { document.getElementById('onSign').textContent = name || 'Your shop'; };
  paintName();
  document.addEventListener('fogline-name', (e) => { name = (e.detail || '').trim(); paintName(); });

  /* ---------- notes ---------- */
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

  /* ---------- the canvas over the picture ---------- */
  const ctx = canvas.getContext('2d');
  let W = 0, S = 1, D = 1;
  const size = () => {
    const r = boxEl.getBoundingClientRect();
    D = Math.min(2, devicePixelRatio || 1); W = r.width; S = W / IW;
    canvas.width = Math.round(W * D); canvas.height = Math.round(r.height * D);
    boxEl.style.setProperty('--s', S.toFixed(4));
  };
  new ResizeObserver(size).observe(boxEl);

  /* ---------- the line: each figure cut out of the picture ---------- */
  // where each one stands (its feet), back of the line first; the door is where they go in
  const OWN = [[411, 884], [476, 885], [545, 875], [595, 870], [650, 863], [704, 860], [755, 857], [806, 852]];
  // the line goes on to the left edge of the street, and newcomers walk in from off it
  const EXTRA = 7;
  const FEET = [...Array.from({ length: EXTRA }, (_, i) => [-40 + i * 57, 893 - i * 1.2]), ...OWN];
  const DOOR = [864, 808];                    // the threshold
  const INSIDE = [[868, 799], [812, 799]];    // a step in, then left, out of sight behind the door's left side
  const OPENING = { x: 833, y: 630, w: 61, h: 179 };
  const Q = { x: 360, y: 712, w: 485, h: 196 };          // the part of the picture the line stands in
  const DOORBOX = { x: 800, y: 600, w: 140, h: 222 };    // the door and its ribbon
  const pic = new Image(), plate = new Image(), matte = new Image();
  plate.src = 'art/opening-day-open.webp';
  pic.src = 'art/opening-day.webp';
  // the people on flat green, drawn by the image model from a close-up of the queue: it only says where each person is
  // (the colours come from the picture itself). It covers picture x 330 + 100/K, y 640 + 230/K, at K pixels per picture pixel.
  matte.src = 'art/opening-day-people.webp';
  const MK = 1536 / 540, MATTE = { x: 330 + 100 / MK, y: 640 + 230 / MK };
  let figs = null, under = null, doorOpen = null;
  const pixels = (im, b) => {
    const c = document.createElement('canvas'); c.width = b.w; c.height = b.h;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(im, b.x * im.naturalWidth / IW, b.y * im.naturalHeight / IH, b.w * im.naturalWidth / IW, b.h * im.naturalHeight / IH, 0, 0, b.w, b.h);
    return g.getImageData(0, 0, b.w, b.h);
  };
  const blur = (src, w, h, r) => {
    const out = new Float32Array(w * h), tmp = new Float32Array(w * h);
    for (let y = 0; y < h; y++) { let acc = 0; for (let x = -r; x < w + r; x++) { if (x + r < w) acc += src[y * w + Math.min(w - 1, x + r)]; if (x - r - 1 >= 0) acc -= src[y * w + x - r - 1]; if (x >= 0 && x < w) tmp[y * w + x] = acc / (2 * r + 1); } }
    for (let x = 0; x < w; x++) { let acc = 0; for (let y = -r; y < h + r; y++) { if (y + r < h) acc += tmp[Math.min(h - 1, y + r) * w + x]; if (y - r - 1 >= 0) acc -= tmp[(y - r - 1) * w + x]; if (y >= 0 && y < h) out[y * w + x] = acc / (2 * r + 1); } }
    return out;
  };
  const prep = () => {
    if (figs || !pic.naturalWidth || !plate.naturalWidth || !matte.naturalWidth) return;
    const A = pixels(pic, Q), B = pixels(plate, Q), n = Q.w * Q.h;
    // the matte, shrunk onto the picture: how green each pixel is says how much of it is street
    const mc = document.createElement('canvas'); mc.width = Q.w; mc.height = Q.h;
    const mg = mc.getContext('2d', { willReadFrequently: true });
    mg.drawImage(matte, MATTE.x - Q.x, MATTE.y - Q.y, matte.naturalWidth / MK, matte.naturalHeight / MK);
    const M = mg.getImageData(0, 0, Q.w, Q.h).data;
    const alpha = new Float32Array(n), hard = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const k = i * 4, green = M[k + 3] < 128 ? 255 : M[k + 1] - Math.max(M[k], M[k + 2]);
      alpha[i] = Math.min(1, Math.max(0, (190 - green) / 130));
      hard[i] = alpha[i] > .35 ? 1 : 0;
    }
    const wide = blur(hard, Q.w, Q.h, 7);                        // where the street shows once they move
    // each person is one piece of the matte: find the pieces and give each to the nearest place in the line
    const owner = new Int8Array(n).fill(-1);
    for (let s = 0; s < n; s++) {
      if (!hard[s] || owner[s] !== -1) continue;
      const piece = [s], seen = [s]; owner[s] = 99; let sx = 0;
      while (piece.length) {
        const i = piece.pop(), x = i % Q.w; sx += x;
        [x > 0 ? i - 1 : -1, x < Q.w - 1 ? i + 1 : -1, i - Q.w, i + Q.w].forEach((j) => { if (j >= 0 && j < n && hard[j] && owner[j] === -1) { owner[j] = 99; piece.push(j); seen.push(j); } });
      }
      const cx = sx / seen.length + Q.x;
      let best = 0; OWN.forEach((f, j) => { if (Math.abs(f[0] - cx) < Math.abs(OWN[best][0] - cx)) best = j; });
      seen.forEach((i) => { owner[i] = best; });
    }
    // the soft edge pixels go with the nearest piece
    const ownerOf = (i) => { if (owner[i] >= 0) return owner[i]; for (let r = 1; r < 4; r++) for (const j of [i - r, i + r, i - r * Q.w, i + r * Q.w]) if (j >= 0 && j < n && owner[j] >= 0) return owner[j]; return -1; };
    const make = (fn) => {
      const c = document.createElement('canvas'); c.width = Q.w; c.height = Q.h;
      const g = c.getContext('2d'), img = g.createImageData(Q.w, Q.h);
      for (let i = 0; i < n; i++) { const a = fn(i); if (!a) continue; const k = i * 4; const src = a.from.data; img.data[k] = src[k]; img.data[k + 1] = src[k + 1]; img.data[k + 2] = src[k + 2]; img.data[k + 3] = a.a * 255; }
      g.putImageData(img, 0, 0); return c;
    };
    under = make((i) => (wide[i] > .02 ? { from: B, a: Math.min(1, wide[i] * 3) } : null));
    const who = new Int8Array(n); for (let i = 0; i < n; i++) who[i] = alpha[i] > .02 ? ownerOf(i) : -1;
    const own = OWN.map((f, j) => make((i) => (who[i] === j ? { from: A, a: alpha[i] } : null)));
    // the extra people further down the line are the same figurines in other coats: a copy with its colours turned
    const recolour = (c, k) => {
      const out = document.createElement('canvas'); out.width = c.width; out.height = c.height;
      const g = out.getContext('2d'); g.filter = `hue-rotate(${[16, -14, 24, -20, 10, -26, 18][k % 7]}deg) saturate(${[.95, .85, 1, .9, .8, .95, .9][k % 7]}) brightness(${[1.03, .96, 1, .94, 1.05, .98, 1][k % 7]})`; g.drawImage(c, 0, 0);
      if (!('filter' in g)) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = `hsla(${[28, 350, 48, 330, 200, 10, 90][k % 7]}, 55%, 45%, .2)`; g.fillRect(0, 0, c.width, c.height); } // Safari has no canvas filters: a wash of colour instead
      return out;
    };
    figs = FEET.map((f, j) => {
      const o = j < EXTRA ? (j * 3 + 1) % OWN.length : j - EXTRA;
      return { home: o, slot: j, from: j, a: 1, c: j < EXTRA ? recolour(own[o], j) : own[o] };
    });
    // the open door, feathered at its edges so it melts into the picture around it
    const Dp = pixels(plate, DOORBOX), c = document.createElement('canvas'); c.width = DOORBOX.w; c.height = DOORBOX.h;
    for (let y = 0; y < DOORBOX.h; y++) for (let x = 0; x < DOORBOX.w; x++) {
      const e = Math.min(x, DOORBOX.w - 1 - x, y, DOORBOX.h - 1 - y);
      Dp.data[(y * DOORBOX.w + x) * 4 + 3] = 255 * Math.min(1, e / 12);
    }
    c.getContext('2d').putImageData(Dp, 0, 0); doorOpen = c;
    // the blossom on each tree, cut out by its colour (pink: red well above green, blue not far below it), so it can sway
    TREES.forEach((tr) => {
      const b = { x: tr.x, y: 0, w: tr.w, h: tr.y + tr.h + 40 }, P = pixels(pic, b), m = P.data;
      for (let i = 0; i < m.length; i += 4) {
        const r = m[i], g = m[i + 1], bl = m[i + 2];
        const pink = Math.min(1, Math.max(0, (r - g - 14) / 22)) * Math.min(1, Math.max(0, (r - 150) / 40)) * (bl > g - 8 ? 1 : 0);
        m[i + 3] = 255 * pink;
      }
      const cv = document.createElement('canvas'); cv.width = b.w; cv.height = b.h; cv.getContext('2d').putImageData(P, 0, 0);
      tr.sprite = cv; tr.box = b;
    });
    if (cutAt && still()) draw(performance.now());
  };
  Promise.all([pic.decode(), plate.decode(), matte.decode()]).then(prep, () => {});

  /* ---------- petals: always a few falling; a click on a tree shakes loose a flurry ---------- */
  // each tree sways about the foot of its trunk; shake is when it was last clicked
  const TREES = [{ x: 0, y: 30, w: 400, h: 380, pivot: [40, 830], shake: -9 }, { x: 1205, y: 20, w: 331, h: 400, pivot: [1500, 830], shake: -9 }];
  const petals = [];
  const PINK = ['#f7c6d4', '#f2a9bf', '#fbd9e3', '#ee9db5', '#f9cfdc'];
  const drop = (t, x, y, burst) => {
    petals.push({
      x: x ?? t.x + Math.random() * t.w, y: y ?? t.y + t.h * (.35 + Math.random() * .6),
      vx: (Math.random() - .5) * (burst ? 70 : 16) + (t.x > 700 ? -10 : 10), vy: 16 + Math.random() * 22 + (burst ? 14 : 0),
      sw: Math.random() * 6, sp: 1.4 + Math.random() * 1.6, r: Math.random() * 6, vr: (Math.random() - .5) * 3,
      s: 3.2 + Math.random() * 2.4, floor: 830 + Math.random() * 185, rest: 0, col: PINK[(Math.random() * PINK.length) | 0], a: 1,
    });
  };

  /* ---------- the ribbon, the door, the line moving in ---------- */
  const owl = window.KeeperPerch?.('opening', section.querySelector('.stage-img')); // hops when the ribbon goes
  let cutAt = 0, visitors = 0, nextStep = 0, stepping = null;
  const ribbon = { knot: [873, 708], l: 806, r: 941 };
  const setCount = () => {
    count.textContent = cutAt ? `Open · ${visitors} visitor${visitors === 1 ? '' : 's'} today${visitors >= 12 ? ' · all of them at yours' : ''}` : 'Opening day · cut the ribbon';
  };
  setCount();
  const cut = (loud = true) => {
    if (cutAt) return;
    cutAt = performance.now();
    section.classList.add('open');
    setTimeout(() => owl?.hop(), 280);
    if (loud) { sound.play('tear', { gain: .4 }); sound.play('bell', { delay: .35, gain: .45 }); sound.play('chime', { delay: .7, gain: .3 }); }
    for (let i = 0; i < 34; i++) drop(TREES[i % 2], DOOR[0] + (Math.random() - .5) * 160, 640 + Math.random() * 60, true);
    nextStep = cutAt + 2400;
    setCount();
    if (still()) draw(performance.now());
  };
  const N = FEET.length;
  // where someone stands at a place in the line (N - 1 is the front, N the threshold, N + 1 gone in), and how big they look
  const slotPos = (s) => {
    if (s > N - 1) {
      const u = Math.min(1, s - (N - 1)), v = Math.max(0, Math.min(1, s - N));
      const [ax, ay] = FEET[N - 1];
      if (s <= N) return [ax + (DOOR[0] - ax) * u, ay + (DOOR[1] - ay) * u, 1 - .08 * u];
      // through the door: a step in, then a turn to the left, behind the door's edge
      const a = Math.min(1, v * 2.4), b = Math.max(0, (v - .35) / .65);
      return [DOOR[0] + (INSIDE[0][0] - DOOR[0]) * a + (INSIDE[1][0] - INSIDE[0][0]) * ease(b), DOOR[1] + (INSIDE[0][1] - DOOR[1]) * a, .92 - .1 * a];
    }
    const i = Math.max(0, Math.min(FEET.length - 1, Math.floor(s))), f = s - i, j = Math.min(FEET.length - 1, i + 1);
    return [FEET[i][0] + (FEET[j][0] - FEET[i][0]) * f, FEET[i][1] + (FEET[j][1] - FEET[i][1]) * f, 1];
  };
  // one step of the line: the one at the front goes in, everyone moves up one, and someone new joins at the back
  const step = (now) => {
    stepping = now;
    figs.forEach((f) => { f.from = f.slot; });
  };

  // the shadow under each pair of feet: blurred once here, not for everyone on every frame
  const shadow = document.createElement('canvas'); shadow.width = 136; shadow.height = 64;
  { const g = shadow.getContext('2d'); g.scale(2, 2); g.translate(34, 16); g.scale(1, .32); const soft = g.createRadialGradient(0, 0, 4, 0, 0, 32); soft.addColorStop(0, 'rgba(28, 20, 12, .85)'); soft.addColorStop(.5, 'rgba(28, 20, 12, .5)'); soft.addColorStop(1, 'rgba(28, 20, 12, 0)'); g.fillStyle = soft; g.fillRect(-34, -40, 68, 80); /* a gradient, since Safari has no canvas blur */ }

  /* ---------- drawing ---------- */
  let last = performance.now(), visible = false, seenFor = 0, landed = false, holding = false;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: .35 }).observe(stage);
  // the ribbon waits for you: its clock only starts once you've arrived (the passage has finished, or the street fills the screen)
  document.addEventListener('glided', (e) => { if (e.detail.el.id === 'logExit') landed = e.detail.down; });
  // and the page waits for it: the first scroll on past an uncut ribbon is held, once, with a nudge
  let nudged = false;
  addEventListener('wheel', (e) => {
    if (cutAt || nudged || e.deltaY <= 2 || !landed) return;
    const r = stage.getBoundingClientRect();
    if (r.top > 60 || r.top < -60) return;
    nudged = true; e.preventDefault();
    note('Not yet. Cut the ribbon first.', 900, 700, 2600);
  }, { passive: false });
  new IntersectionObserver(([e]) => { if (e.intersectionRatio > .85) landed = !holding; else if (e.intersectionRatio < .3) { landed = false; seenFor = 0; } }, { threshold: [0, .3, .85] }).observe(stage);
  /* ---------- arriving: the live street is already there, moving, under the light that opens the passage ----------
     It's held to the screen from before the light covers the logbook until it has landed, so it never starts as a picture. */
  const entry = document.getElementById('logExit');
  const inside = () => { const r = entry.getBoundingClientRect(); return r.top < 0 && r.bottom > innerHeight; };
  let through = 0;
  const hold = (v) => {
    if (v === holding) return;
    holding = v; stage.classList.toggle('held', v);
    section.style.minHeight = v ? '100svh' : ''; section.style.zIndex = v ? 2 : ''; // keeps its place on the page; over the logbook, under the passage
    if (!v && through >= 1) landed = true;
    music();
  };
  // the birds and the breeze come up with the light, and stop when you leave for the armchair
  let springOn = false;
  const music = () => {
    const r = section.getBoundingClientRect();
    const v = holding ? through > .5 : r.top < innerHeight * .5 && r.bottom > innerHeight * .5;
    if (v !== springOn) { springOn = v; sound.spring?.(v ? 1 : 0); }
  };
  entry?.addEventListener('pass', (e) => { through = e.detail; hold(through > .3 && through < 1 && inside()); music(); });
  addEventListener('scroll', () => { if (holding && !inside()) { through = entry.getBoundingClientRect().top < 0 ? 1 : 0; hold(false); } music(); }, { passive: true });
  document.addEventListener('fogline-sound', () => { springOn = false; music(); });
  music();
  function draw(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!W) return;
    ctx.setTransform(D, 0, 0, D, 0, 0); ctx.clearRect(0, 0, W, canvas.height / D);
    ctx.setTransform(D * S, 0, 0, D * S, 0, 0);
    const t = now / 1000;
    const open = cutAt ? (still() ? 1 : ease(Math.min(1, Math.max(0, now - cutAt - 350) / 1200))) : 0;
    // the trees: a breath of breeze, and a good shake when clicked
    if (!still()) TREES.forEach((tr, i) => {
      if (!tr.sprite) return;
      const e = t - tr.shake, ang = .0022 * Math.sin(t * .9 + i * 2) + (e < 3 ? .021 * Math.exp(-e * 2.3) * Math.sin(e * 13) : 0);
      ctx.save(); ctx.translate(tr.pivot[0], tr.pivot[1]); ctx.rotate(ang); ctx.translate(-tr.pivot[0], -tr.pivot[1]);
      ctx.drawImage(tr.sprite, tr.box.x, tr.box.y); ctx.restore();
    });
    if (figs) {
      ctx.drawImage(under, Q.x, Q.y);
      if (open) { ctx.globalAlpha = open; ctx.drawImage(doorOpen, DOORBOX.x, DOORBOX.y); ctx.globalAlpha = 1; }
      // the line moves up a place every couple of seconds once the door is open
      let u = 1;
      if (cutAt && !still()) {
        if (!stepping && now >= nextStep) step(now);
        if (stepping) {
          u = Math.min(1, (now - stepping) / 2000);
          // everyone moves up a place; the one at the front crosses the threshold and goes in, in the same time
          figs.forEach((f) => { f.slot = f.from + (f.from === N - 1 ? 2 * u : ease(u)); });
          if (u >= 1) {
            stepping = null; nextStep = now + 1300;
            figs.forEach((f) => {
              f.slot = Math.round(f.slot);
              if (f.slot >= N + 1) { f.slot = 0; f.from = 0; f.a = 1; visitors++; setCount(); sound.play('bell', { gain: .12 }); }
            });
          }
        }
      }
      figs.slice().sort((a, b) => (b.slot > N) - (a.slot > N) || slotPos(a.slot)[1] - slotPos(b.slot)[1]).forEach((f) => {
        if (f.slot >= N + 1) return;
        const [hx, hy] = OWN[f.home], [px, py, sc] = slotPos(f.slot);
        const moving = stepping && !still() && f.slot !== f.from;
        const bob = moving ? -Math.abs(Math.sin(t * 9 + f.home)) * 2.2 : 0;
        const sway = still() || moving ? 0 : Math.sin(t * 1.3 + f.home * 1.7 + f.slot) * .012;
        ctx.save();
        // inside, they can only be seen through the doorway: walking left takes them behind its edge
        if (f.slot > N) { ctx.beginPath(); ctx.rect(OPENING.x, OPENING.y, OPENING.w, OPENING.h); ctx.clip(); }
        ctx.globalAlpha = f.a;
        if (f.slot <= N) {   // a soft shadow where they stand, so they're on the cobbles, not floating over them
          ctx.save(); ctx.globalAlpha = f.a * .32; ctx.drawImage(shadow, px + 2 - 34 * sc, py + 1 - 16 * sc, 68 * sc, 32 * sc); ctx.restore();
        }
        ctx.translate(px, py + bob); ctx.rotate(sway); ctx.scale(sc, sc); ctx.translate(-hx, -hy);
        ctx.drawImage(f.c, Q.x, Q.y);
        ctx.restore();
      });
    }
    // the ribbon's two ends fall away from the knot
    if (cutAt && !still()) {
      const k = Math.min(1, (now - cutAt) / 1600);
      if (k < 1) {
        ctx.globalAlpha = 1 - k;
        [[ribbon.l, 1], [ribbon.r, -1]].forEach(([ax, side]) => {
          const len = Math.abs(ribbon.knot[0] - ax), ang = side * ease(k) * 1.25;
          ctx.save(); ctx.translate(ax, ribbon.knot[1]); ctx.rotate(ang);
          ctx.fillStyle = '#c4202c'; ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(side * len, -3 + k * 6); ctx.lineTo(side * len, 4 + k * 6); ctx.lineTo(0, 4); ctx.fill();
          ctx.restore();
        });
        ctx.globalAlpha = 1;
      }
    }
    // petals
    if (!still()) {
      if (visible && petals.length < 70 && Math.random() < dt * 4.5) drop(TREES[Math.random() < .5 ? 0 : 1]);
      for (let i = petals.length - 1; i >= 0; i--) {
        const p = petals[i];
        if (p.rest) { p.rest += dt; if (p.rest > 3.5) p.a -= dt * .6; if (p.a <= 0) { petals.splice(i, 1); continue; } }
        else {
          p.sw += dt * p.sp; p.x += (p.vx + Math.sin(p.sw) * 22) * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.vx *= 1 - dt * .4;
          if (p.y >= p.floor) { p.y = p.floor; p.rest = .001; }
          if (p.x < -20 || p.x > IW + 20) { petals.splice(i, 1); continue; }
        }
        ctx.save(); ctx.globalAlpha = p.a * .95; ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.scale(1, p.rest ? .45 : .55 + .45 * Math.abs(Math.sin(p.sw)));   // a petal turning over as it falls; flat once it lands
        ctx.fillStyle = p.col; ctx.beginPath(); ctx.ellipse(0, 0, p.s, p.s * .62, 0, 0, 7); ctx.fill();
        ctx.restore();
      }
    }
  }
  const loop = (now) => {
    requestAnimationFrame(loop);
    if (!visible) { last = now; return; }
    // nobody cut it? after a moment on screen, the Keeper does
    // the ribbon is yours to cut: after a few seconds the Keeper only points at it
    if (!cutAt && landed) { const was = seenFor; seenFor += Math.min(.05, (now - last) / 1000); if (was < 4 && seenFor >= 4) note('Go on. The ribbon’s yours to cut.', 900, 700, 3200); }
    draw(now);
  };
  if (!still()) requestAnimationFrame(loop);
  else { new IntersectionObserver(([e]) => { if (e.isIntersecting) { cut(false); } }, { threshold: .35 }).observe(stage); }

  /* ---------- clickable parts ---------- */
  const add = (label, b, fn) => {
    const [x, y, w, h] = b;
    const el = document.createElement('button');
    el.type = 'button'; el.className = 'sc-hit'; el.style.cssText = pct(x, y, w, h);
    el.dataset.label = label; el.setAttribute('aria-label', label);
    el.addEventListener('click', (e) => fn(e, x + w / 2, y + h / 2));
    boxEl.append(el);
  };
  TREES.forEach((tr, i) => add('Cherry tree · shake it', [tr.x, tr.y, tr.w, tr.h - 20], (e) => {
    const r = boxEl.getBoundingClientRect(), ix = (e.clientX - r.left) / S, iy = (e.clientY - r.top) / S;
    tr.shake = performance.now() / 1000;
    for (let k = 0; k < 40; k++) drop(tr, ix + (Math.random() - .5) * 120, iy + (Math.random() - .5) * 90, true);
    sound.play('whoosh', { x: e.clientX, gain: .18 });
    if (still()) note('Petals everywhere.', ix, iy, 1600);
  }));
  const grey = ['Welcome to our website.', 'We are a family business serving the community.', 'Quality you can trust.', 'Click here to learn more.', 'Your satisfaction is our priority.', 'Under construction since 2019.'];
  [[20, 210], [215, 410], [415, 605], [935, 1130], [1135, 1325], [1330, 1520]].forEach(([x0, x1], i) => {
    add('A grey shop', [x0, 440, x1 - x0, 370], (e, cx) => {
      sound.play('tick', { x: e.clientX, gain: .5 });
      note(`“${grey[i]}” Nobody’s queuing here.`, cx, 600);
    });
  });
  add(`The sign: ${name || 'your shop'}`, [690, 548, 168, 84], (e, cx, cy) => {
    sound.play('chime', { x: e.clientX, gain: .4 });
    note(name ? `<b>${esc(name)}</b>, in gold. The only sign on the street anyone could read from the hill.` : 'Your name goes here. Type it at the top of the page and it lights up in gold.', cx, cy);
  });
  add('Upstairs window', [684, 392, 158, 134], (e, cx, cy) => {
    const on = section.classList.toggle('cozy');
    sound.play(on ? 'hum' : 'clunk', { x: e.clientX, gain: .5 });
    note(on ? 'Someone’s home. That’s what a page with a real person behind it feels like.' : 'Lights down upstairs.', cx, cy);
  });
  add('Lamppost', [480, 515, 64, 230], (e, cx, cy) => {
    const off = section.classList.toggle('lamp-off');
    sound.play('clunk', { x: e.clientX, gain: .5 });
    note(off ? 'Lamp off. It’s daytime; they’d find yours anyway.' : 'Lamp back on.', cx, cy);
  });
  add('The Keeper', [935, 690, 90, 140], (e, cx, cy) => {
    sound.play('hoot', { x: e.clientX });
    if (cutAt) owl?.hop(); else owl?.look(...ribbon.knot, 1800);
    note(cutAt ? `${visitors ? `${visitors} in so far. ` : ''}I just hold the lantern. The page does the rest.` : 'Go on. Cut the ribbon.', cx, cy);
  });
  add('The lighthouse', [1240, 70, 90, 90], (e, cx, cy) => {
    section.classList.remove('beam'); void section.offsetWidth; section.classList.add('beam');
    sound.play('foghorn', { x: e.clientX, gain: .35 });
    note('The lighthouse from the top of the page. It found you in the fog; now look where you are.', cx, cy + 40);
  });
  add('The ribbon · cut it', [800, 620, 140, 190], (e, cx, cy) => {
    if (!cutAt) { cut(true); note(name ? `<b>${esc(name)}</b> is open.` : 'You’re open.', cx, cy - 60, 2200); return; }
    sound.play('creak', { gain: .4 }); sound.play('bell', { delay: .2, gain: .35 });
    note('Come in. <a href="#start">Start your page →</a>', cx, cy - 60);
  });
})();
