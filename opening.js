/* Scene 9: opening day.
   The same street on a bright spring morning. A red ribbon is tied across your shop's door and a line of
   townspeople waits outside. Cut the ribbon (or just wait a moment) and the door swings open, and the line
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
  const FEET = [[411, 884], [476, 885], [545, 875], [595, 870], [650, 863], [704, 860], [755, 857], [806, 852]];
  const SPLIT = [362, 447, 515, 570, 621, 678, 730, 780, 842];
  const DOOR = [866, 806];
  const Q = { x: 360, y: 712, w: 485, h: 196 };          // the part of the picture the line stands in
  const DOORBOX = { x: 800, y: 600, w: 140, h: 222 };    // the door and its ribbon
  const pic = new Image(), plate = new Image();
  plate.src = 'art/opening-day-open.webp';
  pic.src = 'art/opening-day.webp';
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
    if (figs || !pic.naturalWidth || !plate.naturalWidth) return;
    const A = pixels(pic, Q), B = pixels(plate, Q), n = Q.w * Q.h;
    const diff = new Float32Array(n);
    for (let i = 0; i < n; i++) { const k = i * 4; diff[i] = Math.abs(A.data[k] - B.data[k]) + Math.abs(A.data[k + 1] - B.data[k + 1]) + Math.abs(A.data[k + 2] - B.data[k + 2]); }
    const soft = blur(diff, Q.w, Q.h, 4);
    const hard = new Float32Array(n);
    for (let i = 0; i < n; i++) hard[i] = soft[i] > 70 ? 1 : 0;
    const alpha = blur(hard, Q.w, Q.h, 2);                       // the figures, with a soft edge
    const wide = blur(hard, Q.w, Q.h, 9);                        // where the street shows once they move
    const make = (fn) => {
      const c = document.createElement('canvas'); c.width = Q.w; c.height = Q.h;
      const g = c.getContext('2d'), img = g.createImageData(Q.w, Q.h);
      for (let i = 0; i < n; i++) { const a = fn(i); if (!a) continue; const k = i * 4; const src = a.from.data; img.data[k] = src[k]; img.data[k + 1] = src[k + 1]; img.data[k + 2] = src[k + 2]; img.data[k + 3] = a.a * 255; }
      g.putImageData(img, 0, 0); return c;
    };
    under = make((i) => (wide[i] > .02 ? { from: B, a: Math.min(1, wide[i] * 3) } : null));
    figs = FEET.map((f, j) => {
      const x0 = SPLIT[j] - Q.x, x1 = SPLIT[j + 1] - Q.x;
      return { home: j, slot: j, from: j, t0: 0, a: 1, c: make((i) => { const x = i % Q.w; return x >= x0 && x < x1 && alpha[i] > .02 ? { from: A, a: alpha[i] } : null; }) };
    });
    // the open door, feathered at its edges so it melts into the picture around it
    const Dp = pixels(plate, DOORBOX), c = document.createElement('canvas'); c.width = DOORBOX.w; c.height = DOORBOX.h;
    for (let y = 0; y < DOORBOX.h; y++) for (let x = 0; x < DOORBOX.w; x++) {
      const e = Math.min(x, DOORBOX.w - 1 - x, y, DOORBOX.h - 1 - y);
      Dp.data[(y * DOORBOX.w + x) * 4 + 3] = 255 * Math.min(1, e / 12);
    }
    c.getContext('2d').putImageData(Dp, 0, 0); doorOpen = c;
    if (cutAt && still()) draw(performance.now());
  };
  Promise.all([pic.decode(), plate.decode()]).then(prep, () => {});

  /* ---------- petals: always a few falling; a click on a tree shakes loose a flurry ---------- */
  const TREES = [{ x: 0, y: 30, w: 390, h: 360 }, { x: 1220, y: 30, w: 316, h: 380 }];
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
    if (loud) { sound.play('tear', { gain: .4 }); sound.play('bell', { delay: .35, gain: .45 }); sound.play('chime', { delay: .7, gain: .3 }); }
    for (let i = 0; i < 34; i++) drop(TREES[i % 2], DOOR[0] + (Math.random() - .5) * 160, 640 + Math.random() * 60, true);
    nextStep = cutAt + 1400;
    setCount();
    if (still()) draw(performance.now());
  };
  const slotPos = (s) => {
    if (s >= FEET.length) { const u = Math.min(1, s - (FEET.length - 1)); const [ax, ay] = FEET[FEET.length - 1]; return [ax + (DOOR[0] - ax) * u, ay + (DOOR[1] - ay) * u]; }
    const i = Math.max(0, Math.min(FEET.length - 1, Math.floor(s))), f = s - i, j = Math.min(FEET.length - 1, i + 1);
    return [FEET[i][0] + (FEET[j][0] - FEET[i][0]) * f, FEET[i][1] + (FEET[j][1] - FEET[i][1]) * f];
  };
  // one step of the line: the one at the front goes in, everyone moves up one, and someone new joins at the back
  const step = (now) => {
    stepping = now;
    figs.forEach((f) => { f.from = f.slot; });
  };

  /* ---------- drawing ---------- */
  let last = performance.now(), visible = false, seenFor = 0;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: .35 }).observe(stage);
  function draw(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!W) return;
    ctx.setTransform(D, 0, 0, D, 0, 0); ctx.clearRect(0, 0, W, canvas.height / D);
    ctx.setTransform(D * S, 0, 0, D * S, 0, 0);
    const t = now / 1000;
    const open = cutAt ? (still() ? 1 : ease(Math.min(1, (now - cutAt) / 700))) : 0;
    if (figs) {
      ctx.drawImage(under, Q.x, Q.y);
      if (open) { ctx.globalAlpha = open; ctx.drawImage(doorOpen, DOORBOX.x, DOORBOX.y); ctx.globalAlpha = 1; }
      // the line moves up a place every couple of seconds once the door is open
      let u = 1;
      if (cutAt && !still()) {
        if (!stepping && now >= nextStep) step(now);
        if (stepping) {
          u = Math.min(1, (now - stepping) / 1300);
          figs.forEach((f) => { f.slot = f.from + ease(u); });
          if (u >= 1) {
            stepping = null; nextStep = now + 900;
            figs.forEach((f) => {
              if (f.slot >= FEET.length - .001) { f.slot = 0; f.from = 0; f.a = 0; visitors++; setCount(); sound.play('bell', { gain: .12 }); }
              else f.slot = Math.round(f.slot);
            });
          }
        }
      }
      figs.slice().sort((a, b) => slotPos(a.slot)[1] - slotPos(b.slot)[1]).forEach((f, k) => {
        const [hx, hy] = FEET[f.home], [px, py] = slotPos(f.slot);
        const going = Math.max(0, f.slot - (FEET.length - 1));          // 0..1 on the way through the door
        if (f.slot < .999 && f.a < 1) f.a = Math.min(1, f.a + dt * 1.6); // a newcomer fades in at the back
        const moving = stepping && !still() && f.slot !== f.from;
        const bob = moving ? -Math.abs(Math.sin(t * 9 + f.home)) * 2.2 : 0;
        const sway = still() ? 0 : Math.sin(t * 1.3 + f.home * 1.7) * .012;
        const sc = 1 - going * .22;
        ctx.save();
        ctx.globalAlpha = f.a * (1 - ease(going));
        ctx.translate(px, py + bob); ctx.rotate(sway); ctx.scale(sc, sc); ctx.translate(-hx, -hy);
        ctx.drawImage(f.c, Q.x, Q.y);
        ctx.restore();
      });
    }
    // the ribbon's two ends fall away from the knot
    if (cutAt && !still()) {
      const k = Math.min(1, (now - cutAt) / 1100);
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
    if (!cutAt) { seenFor += Math.min(.05, (now - last) / 1000); if (seenFor > 4.5) { cut(true); note('The Keeper couldn’t wait. You’re open.', 940, 700, 2600); } }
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
