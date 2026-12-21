/* Scene 5: the workbench. "You give us 30 minutes. We do the rest."
   It slides in live under the card from the cabinet, then holds still while scrolling runs five steps,
   one tool each: the tea is yours (the call, and its notes appear beside the cup); the pencil, paint,
   bulb and scissors are ours, and each leaves something you can see on the drawing. A tally keeps
   your time at 30 minutes while ours grows. Any tool can be clicked; the bulb switches the lights
   whenever you like. The room keeps moving (lamp, steam, dust, the lighthouse beam) and a music box plays. */
(() => {
  const section = document.getElementById('bench');
  if (!section) return;
  const stage = document.getElementById('benchStage');
  const boxEl = document.getElementById('benchBox');
  const panel = document.getElementById('benchPanel');
  const bubble = document.getElementById('benchBubble');
  const sign = document.getElementById('benchSign');
  const reveal = document.getElementById('signRevealRect');
  const tag = document.getElementById('winTag');
  const tagText = document.getElementById('winTagText');
  const $ = (id) => document.getElementById(id);
  const sound = window.FogSound || { play() {} };
  const IW = 1536, IH = 1024;
  const pct = (x, y, w, h) => `left:${x / IW * 100}%;top:${y / IH * 100}%;width:${w / IW * 100}%;height:${h / IH * 100}%`;
  const esc = (v) => v.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  let name = '';
  try { name = (localStorage.getItem('fogline-name') || '').trim(); } catch (e) {}

  /* ---------- the sign, written in pencil ---------- */
  const fitSign = () => {
    sign.textContent = name || 'Your shop';
    sign.removeAttribute('textLength'); sign.removeAttribute('lengthAdjust');
    try { if (sign.getComputedTextLength() > 192) { sign.setAttribute('textLength', 192); sign.setAttribute('lengthAdjust', 'spacingAndGlyphs'); } } catch (e) {}
  };
  let drawn = false;
  const drawSign = () => {
    fitSign();
    const t0 = performance.now(), dur = 1300;
    const step = (now) => {
      const k = Math.max(0, Math.min(1, (now - t0) / dur));
      reveal.setAttribute('width', (230 * (1 - Math.pow(1 - k, 2))).toFixed(1));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    drawn = true;
  };
  document.addEventListener('fogline-name', (e) => { name = e.detail || ''; if (drawn) fitSign(); });

  /* ---------- the five tools ---------- */
  const updates = ['Open', 'New hours', 'Fresh photos', 'Winter menu', 'Now booking', 'Open late'];
  let upd = 0;
  const paints = { rust: '#c4542a', blue: '#2f69b0', green: '#4f7d22' };
  const setPaint = (c) => section.style.setProperty('--paint', c);
  let paintKey = 'rust';
  setPaint(paints.rust);
  const snip = () => {
    upd = (upd + 1) % updates.length;
    tagText.textContent = updates[upd];
    tag.classList.remove('swing'); void tag.getBoundingClientRect(); tag.classList.add('swing');
  };
  const tools = [
    { i: 0, label: 'Tea · your 30 minutes', b: [322, 552, 230, 166], act: (x, at) => { if (at >= 1) { motion('tea', null, x); sound.play('water', { x, gain: .4 }); } } },
    { i: 1, label: 'Pencil · we write it', b: [168, 768, 284, 96], act: (x, at) => { if (at >= 2) { motion('pencil', null, x); } } },
    ...Object.entries(paints).map(([k, c], j) => ({ i: 2, paint: k, label: `${k === 'rust' ? 'Rust' : k === 'blue' ? 'Blue' : 'Green'} paint · we design it`, b: [674 + j * 70, 760, 66, 76], act: (x, at) => {
      setPaint(c); paintKey = k;
      if (at >= 3) motion('paint', paintMove(k), x);
      boxEl.querySelectorAll('.tool[data-paint]').forEach((o) => o.setAttribute('aria-pressed', o.dataset.paint === k));
      if (at >= 3) { sound.play('pop', { x }); sound.play('water', { x, delay: .05, gain: .35 }); }
    } })),
    { i: 3, label: `Bulb · ${matchMedia('(hover: none)').matches ? 'tap' : 'click'} to switch it`, b: [922, 766, 122, 86], stay: true, act: (x) => {
      // the bulb works whenever you like: lights on, lights off
      const on = section.classList.toggle('lit');
      sound.play(on ? 'hum' : 'clunk', { x, gain: .6 });
      syncBulb(); motion('bulb');
    } },
    { i: 4, label: 'Scissors · we keep it sharp', b: [1058, 766, 400, 96], act: (x, at) => {
      if (at >= 5) { snip(); motion('snip', null, x); sound.play('squeak', { x, gain: .5 }); }
    } },
  ];
  tools.forEach((t) => {
    const [x, y, w, h] = t.b;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'bench-hit tool'; b.style.cssText = pct(x, y, w, h);
    b.dataset.label = t.label; b.dataset.step = t.i + 1; b.setAttribute('aria-label', t.label);
    if (t.paint) { b.dataset.paint = t.paint; b.setAttribute('aria-pressed', t.paint === 'rust'); }
    b.addEventListener('click', (e) => { const at = step; t.act(e.clientX, at); if (!t.stay && at < t.i + 1) goStep(t.i + 1); });
    boxEl.append(b);
  });

  // scale for things drawn on the picture (1 = the picture at its own size)
  new ResizeObserver(() => boxEl.style.setProperty('--s', (boxEl.clientWidth / IW).toFixed(4))).observe(boxEl);

  /* ---------- the workshop is alive: the lamp breathes, steam curls off the tea, dust turns in the light,
     and the lighthouse beam passes the round window now and then ---------- */
  const amb = (cls, box) => {
    const el = document.createElement('div');
    el.className = cls; el.setAttribute('aria-hidden', 'true');
    if (box) el.style.cssText = pct(...box);
    boxEl.querySelector('img').after(el);
    return el;
  };
  amb('ba-lamp', [520, 60, 630, 700]);
  amb('ba-steam', [380, 380, 90, 200]).innerHTML = '<i></i><i></i><i></i>';
  amb('ba-window', [937, 32, 372, 372]).innerHTML = '<i></i>'; // the lighthouse's beam, turning, seen through the porthole

  // dust turning slowly in the cone of lamplight (drawn in picture space, so it stays in the cone at any size)
  const dust = document.createElement('canvas');
  dust.className = 'ba-dust'; dust.setAttribute('aria-hidden', 'true');
  boxEl.querySelector('.ba-lamp').after(dust);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const dx = dust.getContext('2d');
    const motes = Array.from({ length: 90 }, () => ({
      x: 560 + Math.random() * 560, y: 280 + Math.random() * 500, r: .8 + Math.random() * 1.8,
      vx: -4 + Math.random() * 8, vy: -3 + Math.random() * 6, ph: Math.random() * 6.28, sp: .5 + Math.random() * .9,
    }));
    let k = 1, running = false, last = 0;
    new ResizeObserver(() => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      k = dust.clientWidth / IW; dust.width = dust.clientWidth * dpr; dust.height = dust.clientHeight * dpr;
      dx.setTransform(k * dpr, 0, 0, k * dpr, 0, 0);
    }).observe(dust);
    const frame = (t) => {
      if (!running) return;
      const dt = Math.min(.05, (t - (last || t)) / 1000); last = t;
      dx.clearRect(0, 0, IW, IH);
      const lampOn = !section.classList.contains('lamp-off');
      for (const m of motes) {
        m.x += (m.vx + Math.sin(t / 2100 + m.ph) * 7) * dt; m.y += (m.vy + Math.cos(t / 2600 + m.ph) * 5) * dt;
        if (m.y < 270) m.y = 780; if (m.y > 790) m.y = 280;
        // inside the cone: it widens from the lamp (835, 280) to the bench
        const half = 40 + (m.y - 280) * .55, off = Math.abs(m.x - 835) / half;
        if (off > 1.25) { m.x = 835 + (Math.random() - .5) * half * 1.6; continue; }
        const a = (lampOn ? 1 : .15) * Math.max(0, 1 - off * off) * (.25 + .55 * (.5 + .5 * Math.sin(t / 650 * m.sp + m.ph)));
        if (a < .02) continue;
        dx.fillStyle = `rgba(255, 232, 190, ${a.toFixed(3)})`;
        dx.beginPath(); dx.arc(m.x, m.y, m.r, 0, 6.283); dx.fill();
      }
      requestAnimationFrame(frame);
    };
    new IntersectionObserver(([e]) => {
      const was = running; running = e.isIntersecting;
      if (running && !was) { last = 0; requestAnimationFrame(frame); }
    }).observe(section);
  }

  // screen readers hear whether the bulb is on, whichever way it was switched
  const syncBulb = () => boxEl.querySelector('.tool[data-step="4"]')?.setAttribute('aria-pressed', section.classList.contains('lit'));
  new MutationObserver(syncBulb).observe(section, { attributes: true, attributeFilter: ['class'] });

  /* ---------- step 4: the bulb on the bench glows when the shop's lights are on ---------- */
  const bulb = document.createElement('div');
  bulb.className = 'bench-bulb'; bulb.setAttribute('aria-hidden', 'true'); bulb.style.cssText = pct(838, 690, 240, 230);
  boxEl.append(bulb);

  /* ---------- step 1: the call. A card of notes slides out beside the tea ---------- */
  const notes = document.createElement('div');
  notes.className = 'bench-notes'; notes.setAttribute('aria-hidden', 'true'); notes.style.cssText = pct(186, 694, 226, 100);
  const fillNotes = () => {
    notes.innerHTML = `<b>${name ? `Call · ${esc(name)}` : 'Our call'}</b><i>what you sell</i><i>who comes in, and why</i><i>photos: on your phone</i>`;
  };
  fillNotes();
  boxEl.append(notes);
  document.addEventListener('fogline-name', fillNotes);

  /* ---------- the tools move when they're used ----------
     Each tool is cut out of the picture along its outline (polygons in picture pixels). While one moves, a
     copy of it is drawn on a canvas over the bench, and the spot it left is covered with wood (or wall)
     cloned from just beside it, so there's never a ghost left behind. At rest nothing is drawn. */
  const TOOL = {
    cup: { pts: [[370, 574], [380, 563], [400, 559], [433, 557], [465, 559], [490, 563], [503, 573], [501, 600], [497, 620], [489, 640], [480, 656], [477, 668], [434, 671], [396, 668], [392, 656], [386, 645], [377, 648], [360, 643], [345, 634], [333, 620], [329, 605], [333, 588], [342, 579], [353, 576], [369, 580]],
      hole: [[346, 600], [352, 592], [363, 590], [371, 597], [372, 614], [371, 630], [360, 630], [350, 621], [345, 610]], clone: [-180, 0] },
    pencil: { pts: [[177, 806], [182, 803], [385, 803], [437, 817], [446, 821], [437, 825], [390, 836], [182, 836], [177, 832]], clone: [0, -40] },
    bulb: { pts: [...Array.from({ length: 24 }, (_, i) => [965 + 39 * Math.cos(i / 24 * 6.283), 806 + 35 * Math.sin(i / 24 * 6.283)])], base: [[988, 786], [1012, 798], [1032, 806], [1042, 820], [1040, 838], [1024, 848], [1004, 845], [992, 836], [984, 828]] },
    rust: { pts: [[676, 762], [734, 762], [738, 768], [738, 800], [672, 800], [672, 768]] },
    blue: { pts: [[748, 762], [802, 762], [806, 768], [806, 800], [744, 800], [744, 768]] },
    green: { pts: [[817, 762], [874, 762], [878, 768], [878, 800], [813, 800], [813, 768]] },
    tray: { pts: [[662, 797], [902, 797], [902, 850], [662, 850]] },
    bladeUp: { pts: [[1063, 818], [1072, 811], [1098, 804], [1166, 799], [1184, 799], [1184, 812]] },
    bladeDown: { pts: [[1063, 818], [1184, 812], [1184, 831], [1166, 831], [1084, 824]] },
  };
  TOOL.bulb.pts = TOOL.bulb.pts.concat(TOOL.bulb.base);
  // cut from a plain copy of the full picture: the page's own <img> uses srcset, so its reported size isn't its pixels
  const pic = new Image();
  pic.src = 'art/workbench.webp';
  const mover = document.createElement('canvas');
  mover.className = 'bench-move'; mover.setAttribute('aria-hidden', 'true');
  boxEl.querySelector('.bench-fx').after(mover);
  const mx = mover.getContext('2d');
  const bounds = (pts) => {
    const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
    const x = Math.floor(Math.min(...xs)) - 4, y = Math.floor(Math.min(...ys)) - 4;
    return [x, y, Math.ceil(Math.max(...xs)) + 4 - x, Math.ceil(Math.max(...ys)) + 4 - y];
  };
  const trace = (c, pts, ox, oy) => { c.moveTo(pts[0][0] - ox, pts[0][1] - oy); pts.slice(1).forEach((q) => c.lineTo(q[0] - ox, q[1] - oy)); c.closePath(); };
  // cut a tool out (or, with `from`, clone what's beside it into its shape with soft edges)
  const cut = (t, from) => {
    const [x, y, w, h] = bounds(t.pts), f = pic.naturalWidth / IW, R = 2;
    const c = document.createElement('canvas'); c.width = w * R; c.height = h * R;
    const g = c.getContext('2d'); g.scale(R, R);
    const [dx, dy] = from || [0, 0];
    g.drawImage(pic, (x + dx) * f, (y + dy) * f, w * f, h * f, 0, 0, w, h);
    const m = document.createElement('canvas'); m.width = c.width; m.height = c.height;
    const mg = m.getContext('2d'); mg.scale(R, R);
    if (from) { mg.filter = 'blur(2.5px)'; mg.lineWidth = 7; mg.lineJoin = 'round'; }
    mg.beginPath(); trace(mg, t.pts, x, y); if (t.hole && !from) trace(mg, t.hole, x, y);
    mg.fill('evenodd'); if (from) mg.stroke();
    g.globalCompositeOperation = 'destination-in'; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(m, 0, 0);
    return { c, x, y, w, h };
  };
  const SP = {}, PATCH = {};
  const prep = () => {
    if (SP.cup || !pic.naturalWidth) return;
    Object.entries(TOOL).forEach(([k, t]) => { SP[k] = cut(t); if (t.clone) PATCH[k] = cut(t, t.clone); });
    PATCH.blades = cut({ pts: TOOL.bladeUp.pts.concat(TOOL.bladeDown.pts.slice(2)) }, [0, -38]);
  };
  const ready = () => pic.decode().then(prep, () => {});
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); ready(); } }, { rootMargin: '100% 0px' });
    io.observe(section);
  } else ready();

  // the canvas draws in picture pixels, whatever size the picture is shown at
  let K = 1;
  new ResizeObserver(() => {
    const dpr = Math.min(2, devicePixelRatio || 1);
    K = mover.clientWidth / IW * dpr; mover.width = Math.round(mover.clientWidth * dpr); mover.height = Math.round(mover.clientHeight * dpr);
  }).observe(mover);
  const ez = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
  // draw one cut-out at a pose: moved by (dx, dy), turned by rot degrees around (px, py), lifted `lift` px off the table
  const put = (sp, { dx = 0, dy = 0, rot = 0, px = 0, py = 0, lift = 0 } = {}) => {
    mx.save();
    mx.translate(px + dx, py + dy); mx.rotate(rot * Math.PI / 180); mx.translate(-px, -py);
    if (lift > 0) { mx.shadowColor = 'rgba(25, 12, 2, .45)'; mx.shadowBlur = (4 + lift * .35) * K; mx.shadowOffsetY = lift * .55 * K; mx.shadowOffsetX = lift * .15 * K; }
    mx.drawImage(sp.c, sp.x, sp.y, sp.w, sp.h);
    mx.restore();
  };
  const patch = (pa) => mx.drawImage(pa.c, pa.x, pa.y, pa.w, pa.h);

  // the five movements (t runs 0 → 1)
  const JAR = { rust: 705, blue: 775, green: 845.5 };
  const MOVE = {
    // tea: picked up, a sip, set back down on its saucer
    tea: [2.1, (t) => {
      const up = ez(t / .26), down = ez((t - .7) / .22);
      let L = 40 * (up - down);
      if (t > .92) L += 2.5 * Math.sin((t - .92) / .08 * Math.PI);
      const sip = t > .26 && t < .7 ? -3 * Math.sin((t - .26) / .44 * Math.PI) : 0;
      if (L > .3) {
        patch(PATCH.cup);
        // the saucer's well, where the cup stood: its colours, with the faint ring the cup's foot sat in
        mx.save(); mx.translate(434, 659); mx.scale(1, .2);
        const gr = mx.createRadialGradient(0, 0, 6, 0, 0, 80);
        gr.addColorStop(0, 'rgb(204, 150, 106)'); gr.addColorStop(.7, 'rgb(192, 138, 96)'); gr.addColorStop(.88, 'rgba(178, 124, 84, .9)'); gr.addColorStop(1, 'rgba(160, 110, 70, 0)');
        mx.fillStyle = gr; mx.beginPath(); mx.arc(0, 0, 80, 0, 6.283); mx.fill();
        mx.strokeStyle = 'rgba(140, 92, 52, .45)'; mx.lineWidth = 7; mx.beginPath(); mx.arc(0, 3, 46, 0, 6.283); mx.stroke();
        mx.restore();
      }
      put(SP.cup, { dy: -L, rot: -10 * (up - down) + sip, px: 434, py: 668, lift: L });
    }, (x) => { sound.play('clink', { x, delay: .05, gain: .35 }); sound.play('clink', { x, delay: 1.95, gain: .8 }); }],
    // pencil: up off the bench, over to the drawing, writes along the sign, and back
    pencil: [3.3, (t) => {
      const C = [311, 820], T = [134, 1], W = 32, S = [792, 463], E = [892, 463];
      const at = (th, tip) => { const r = th * Math.PI / 180; return [tip[0] - (T[0] * Math.cos(r) - T[1] * Math.sin(r)), tip[1] - (T[0] * Math.sin(r) + T[1] * Math.cos(r))]; };
      const ws = at(W, S), we = at(W, E), rest = [C[0], C[1] - 16];
      let c, rot, lift;
      if (t < .12) { const u = ez(t / .12); c = [C[0], C[1] - 16 * u]; rot = 0; lift = 16 * u; }
      else if (t < .38) { const u = ez((t - .12) / .26); c = [rest[0] + (ws[0] - rest[0]) * u, rest[1] + (ws[1] - rest[1]) * u - 40 * Math.sin(u * Math.PI)]; rot = W * u; lift = 16 + 10 * Math.sin(u * Math.PI); }
      else if (t < .72) {
        const v = (t - .38) / .34, w = Math.sin(v * Math.PI * 11);
        c = at(W + 1.5 * w, [S[0] + (E[0] - S[0]) * v, S[1] + 3 * w]); rot = W + 1.5 * w; lift = 5;
      } else if (t < .92) { const u = ez((t - .72) / .2); c = [we[0] + (rest[0] - we[0]) * u, we[1] + (rest[1] - we[1]) * u - 40 * Math.sin(u * Math.PI)]; rot = W * (1 - u); lift = 16 + 10 * Math.sin(u * Math.PI); }
      else { const u = ez((t - .92) / .08); c = [C[0], C[1] - 16 * (1 - u)]; rot = 0; lift = 16 * (1 - u); }
      patch(PATCH.pencil);
      put(SP.pencil, { dx: c[0] - C[0], dy: c[1] - C[1], rot, px: C[0], py: C[1], lift });
    }, (x) => { sound.play('tick', { x, gain: .35 }); sound.play('scratch', { x, delay: 1.25, dur: 1.1 }); sound.play('tick', { x, delay: 3.1, gain: .4 }); }],
    // the bulb rocks on the bench as it's switched
    bulb: [1.4, (t) => put(SP.bulb, { rot: 7 * Math.sin(t * Math.PI * 4) * (1 - t), px: 975, py: 846 }), (x) => [.18, .52].forEach((d, i) => sound.play('glass', { x, delay: d, gain: .25 - i * .1 }))],
    // the scissors snip twice
    snip: [1.1, (t) => {
      const a = 11 * Math.abs(Math.sin(t * Math.PI * 2));
      patch(PATCH.blades);
      put(SP.bladeUp, { rot: a, px: 1184, py: 812 });
      put(SP.bladeDown, { rot: -a, px: 1184, py: 812 });
    }, (x) => [.55, 1.08].forEach((d) => sound.play('tick', { x, delay: d, gain: .8 }))],
  };
  // play a movement (starting it again if it's already going); the canvas is cleared when nothing moves
  const runs = new Map();
  const tellMoving = () => { section.dataset.moving = [...runs.keys()].join(' '); };
  let mraf = 0;
  const loop = (now) => {
    mx.setTransform(1, 0, 0, 1, 0, 0); mx.clearRect(0, 0, mover.width, mover.height);
    mx.setTransform(K, 0, 0, K, 0, 0);
    runs.forEach((r, key) => { const t = (now - r.t0) / (r.dur * 1000); if (t >= 1) { runs.delete(key); tellMoving(); } else r.fn(t); });
    if (runs.size) mraf = requestAnimationFrame(loop);
    else { mx.setTransform(1, 0, 0, 1, 0, 0); mx.clearRect(0, 0, mover.width, mover.height); mraf = 0; }
  };
  // scrolled away mid-movement: stop, and leave the bench as the picture has it
  new IntersectionObserver((es) => {
    if (es.some((e) => e.isIntersecting) || !runs.size) return;
    runs.clear(); tellMoving(); cancelAnimationFrame(mraf); mraf = 0;
    mx.setTransform(1, 0, 0, 1, 0, 0); mx.clearRect(0, 0, mover.width, mover.height);
  }).observe(section);
  const motion = (key, spec, x = null) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    prep(); if (!SP.cup) return;
    const [dur, fn, sfx] = spec || MOVE[key];
    if (sfx) sfx(x);
    runs.set(key.startsWith('paint') ? 'paint' : key, { fn, dur, t0: performance.now() });
    tellMoving();
    if (!mraf) mraf = requestAnimationFrame(loop);
  };
  // paint: the jar rocks in the tray and three drops arc over onto the awning
  const paintMove = (key) => [2, (t) => {
    const cx = JAR[key], col = paints[key];
    put(SP[key], { rot: t < .7 ? 7 * Math.sin(t * Math.PI * 6) * Math.pow(1 - t / .7, 1.3) : 0, px: cx, py: 800 });
    put(SP.tray);
    for (let i = 0; i < 3; i++) {
      const u = (t - (.1 + i * .11)) / .3; if (u < 0) continue;
      const to = [735 + i * 105, 508 + (i % 2) * 10];
      mx.fillStyle = col;
      if (u < 1) {
        const x = cx + (to[0] - cx) * u, y = 765 + (to[1] - 765) * u - 120 * Math.sin(u * Math.PI);
        mx.beginPath(); mx.ellipse(x, y, 4.5, 5.5, 0, 0, 6.283); mx.fill();
      } else {
        const v = Math.min(1, (u - 1) / .9); mx.globalAlpha = 1 - v;
        mx.beginPath(); mx.ellipse(to[0], to[1], 4 + 9 * v, 2.5 + 4 * v, 0, 0, 6.283); mx.fill(); mx.globalAlpha = 1;
      }
    }
  }, (x) => { sound.play('clink', { x, delay: .1, gain: .3 }); [.8, 1.02, 1.24].forEach((d) => sound.play('drip', { x, delay: d })); }];

  /* ---------- the five steps, one per stretch of scroll ----------
     Each step is a state, so scrolling back up takes the drawing back too. */
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'off';
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const STEPS = [.12, .26, .4, .54, .68], DONE = .82;
  const items = [...document.querySelectorAll('#benchSteps li')];
  const count = $('benchCount'), now = $('benchNow'), ours = $('benchOurs');
  const oursBar = section.querySelector('.bt-us b');
  const OURS = ['not yet', 'listening', 'writing', 'designing', 'launching', 'every month', 'all of it'];
  const WIDTH = [0, 16, 36, 58, 80, 92, 100];
  const SAY = [
    ['Scroll and watch us build it.', 'Or pick up any tool on the bench.'],
    ['We listen. This part is yours.', 'One 30-minute call: what you sell, who buys it, what they always ask. Send us the photos on your phone. That’s all we need from you.'],
    ['We write it.', 'Real words for your customers, on a working draft at a private link. Not a mood board.'],
    ['We design it.', 'Colour, type, and your own photos made to shine. Change anything, as many rounds as it takes. Try the other pots.'],
    ['We launch it.', `Your domain, fast on every phone, set up to be found, and a form that lands in your inbox. ${matchMedia('(hover: none)').matches ? 'Tap' : 'Click'} the bulb.`],
    ['We keep it sharp.', 'New hours, a new menu, a fresh photo: text us and it’s done. Snip again.'],
  ];
  const doneLine = () => ['That’s the whole job.', `Your part was the tea. ${name ? `<b>${esc(name)}</b> got` : 'You got'} a sign, colour, the lights on, and someone keeping it sharp. <a href="#start">Start with a call →</a>`];
  let step = -1, finished = null;
  const setStep = (n, fin) => {
    if (n === step && fin === finished) return;
    const prev = step; step = n; finished = fin;
    section.dataset.step = n;
    section.classList.toggle('built', !!fin);
    count.textContent = `${n} / 5`;
    items.forEach((li, i) => { li.classList.toggle('done', i < n); li.classList.toggle('now', i === n - 1 && !fin); });
    const [h, t] = fin ? doneLine() : SAY[n];
    now.innerHTML = `<b>${h}</b><span>${t}</span>`;
    now.classList.remove('turn'); void now.offsetWidth; now.classList.add('turn'); // the new line eases in
    ours.textContent = OURS[fin ? 6 : n];
    oursBar.style.width = WIDTH[fin ? 6 : n] + '%';
    // the drawing, as far as the steps have got
    section.classList.toggle('listening', n >= 1);
    if (n >= 2 && !drawn) drawSign();
    if (n < 2 && drawn) { reveal.setAttribute('width', 0); drawn = false; } // back up: the sign is unwritten again
    section.classList.toggle('drafted', n >= 2);
    section.classList.toggle('painted', n >= 3);
    if (n >= 4 && prev < 4) section.classList.add('lit');
    if (n < 4) section.classList.remove('lit');
    section.classList.toggle('sharp', n >= 5);
    boxEl.querySelectorAll('.tool').forEach((b) => b.classList.toggle('now', +b.dataset.step === n && !fin));
    if (prev >= 0 && n > prev) { stepSound(n); stepMove(n); }
  };
  // the tool for the step you've just reached is picked up and used
  const stepMove = (n) => motion(...[[], ['tea'], ['pencil'], ['paint', paintMove(paintKey)], ['bulb'], ['snip']][n]);
  const stepSound = (n) => {
    if (n === 1) sound.play('water', { gain: .5 });
    if (n === 2) { sound.play('page'); sound.play('page', { delay: .35, gain: .7 }); sound.play('page', { delay: .7, gain: .5 }); }
    if (n === 3) { sound.play('pop'); sound.play('water', { delay: .05, gain: .35 }); }
    if (n === 4) sound.play('hum', { gain: .6 });
    if (n === 5) sound.play('squeak', { gain: .5 });
  };
  const progress = () => {
    const r = section.getBoundingClientRect(), run = section.offsetHeight - innerHeight;
    return run < 10 ? 1 : clamp(-r.top / run);
  };
  // the music box plays while you're at the bench (including while it slides in), and stops when you leave
  let shopOn = false;
  const music = () => {
    const r = section.getBoundingClientRect();
    const v = (r.top < innerHeight * .5 && r.bottom > innerHeight * .5) || section.querySelector('.bench-pin').classList.contains('held');
    if (v !== shopOn) { shopOn = v; sound.workshop?.(v ? (section.classList.contains('lamp-off') ? .45 : 1) : 0); }
  };
  const update = () => {
    music();
    if (reduced) { setStep(5, true); return; }
    const p = progress();
    const n = STEPS.filter((t) => p >= t).length;
    const fin = p >= DONE;
    if (fin && !finished) sound.play('bell', { gain: .35 });
    setStep(n, fin);
  };
  // a click on a tool (or a numbered step) takes the scroll to its step
  const goStep = (n) => {
    const run = section.offsetHeight - innerHeight;
    const top = section.getBoundingClientRect().top + scrollY + run * (STEPS[n - 1] + .03);
    scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
  };
  items.forEach((li, i) => li.querySelector('button').addEventListener('click', () => goStep(i + 1)));
  let rq = 0;
  addEventListener('scroll', () => { if (!rq) rq = requestAnimationFrame(() => { rq = 0; update(); }); }, { passive: true });
  addEventListener('resize', update);
  update();

  /* ---------- the rest of the bench ---------- */
  let timer = 0;
  const note = (html, ix, iy) => {
    bubble.querySelector('p').innerHTML = html; bubble.hidden = false;
    bubble.style.animation = 'none'; void bubble.offsetWidth; bubble.style.animation = '';
    const br = boxEl.getBoundingClientRect(), sr = stage.getBoundingClientRect(), s = br.width / IW;
    const px = br.left - sr.left + ix * s, py = br.top - sr.top + iy * s;
    const sw = stage.clientWidth, bw = Math.min(bubble.offsetWidth, sw - 24), left = px > sw * .6;
    bubble.style.left = Math.max(12, Math.min(sw - bw - 12, left ? px - bw - 16 : px + 16)) + 'px';
    bubble.style.top = Math.max(12, Math.min(stage.clientHeight - bubble.offsetHeight - 12, py - bubble.offsetHeight / 2)) + 'px';
    clearTimeout(timer); timer = setTimeout(() => { bubble.hidden = true; }, 3000);
  };
  // the Keeper is balanced on a spool of thread, more or less
  const owl = window.KeeperPerch?.('bench', boxEl.querySelector('.stage-img'));
  if (owl?.canvas) new IntersectionObserver(([e], me) => { if (e.isIntersecting) { me.disconnect(); setTimeout(owl.wobble, 1200); } }, { threshold: 1 }).observe(owl.canvas);
  const extras = [
    { label: 'Round window', b: [905, 20, 440, 440], act: (x) => { sound.play('glass', { x, gain: .8 }); return 'That’s the lighthouse from the top of the page. Its beam still comes round every few seconds. We work where we can see it.'; } },
    { label: 'Lamp', b: [694, 0, 284, 306], act: (x) => {
      const off = section.classList.toggle('lamp-off');
      sound.play('clunk', { x, gain: .6 });
      if (shopOn) sound.workshop?.(off ? .45 : 1); // the music box plays softer in the dark
      return off ? 'Lamp off. Good thing the windows have their own light, if you’ve launched.' : 'Lamp on. Back to work.';
    } },
    { label: 'The Keeper', b: [1140, 340, 165, 280], act: (x) => { sound.play('hoot', { x }); sound.play('creak', { x, gain: .25, delay: .15 }); owl?.wobble(); return 'I sit on the thread. Every page is stitched by hand, even the parts AI helps with.'; } },
    { label: 'Set square', b: [446, 752, 208, 106], act: (x) => { sound.play('tick', { x }); return 'Every page sits on a grid. You won’t see it. You’d notice if it were missing.'; } },
    { label: 'Brushes', b: [500, 268, 164, 180], act: (x) => { sound.play('page', { x }); return 'The paint pots on the bench are the ones that work. Try them.'; } },
    { label: 'Ruler', b: [1318, 652, 218, 110], act: (x) => { sound.play('tick', { x }); return 'Measured twice: loads in under two seconds on a phone, or we keep going.'; } },
  ];
  extras.forEach((p) => {
    const [x, y, w, h] = p.b;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'bench-hit'; b.style.cssText = pct(x, y, w, h);
    b.dataset.label = p.label; b.setAttribute('aria-label', p.label);
    b.addEventListener('click', (e) => note(p.act(e.clientX), x + w / 2, y + h / 2));
    boxEl.prepend(b);
  });
  boxEl.querySelector('img').after(...boxEl.querySelectorAll('.bench-hit:not(.tool)'));

  /* ---------- arriving: the live workbench slides in from the right while the card flies over from the cabinet ----------
     It follows the same path the (hidden) workbench picture takes in the cabinet's exit, so the card lands exactly on the easel. */
  const pin = section.querySelector('.bench-pin');
  const entry = document.getElementById('cabExit');
  const smooth = (u) => u * u * (3 - 2 * u);
  const PATH = [[.3, 1.1], [.33, 1], [.78, 0]];
  const slideX = (p) => {
    if (p <= PATH[0][0]) return PATH[0][1];
    for (let i = 1; i < PATH.length; i++) if (p <= PATH[i][0]) {
      const [t0, a] = PATH[i - 1], [t1, b] = PATH[i];
      return a + (b - a) * smooth((p - t0) / (t1 - t0));
    }
    return 0;
  };
  // two passes move this pin (coming in from the cabinet, leaving for the stage); whichever holds it lets it go
  let holder = null;
  const hold = (who, x) => {
    holder = who; pin.classList.add('held'); section.style.zIndex = 2; // over what's underneath, under the flying card
    pin.style.transform = x ? `translateX(${(x * 100).toFixed(2)}vw)` : '';
  };
  const letGo = (who) => {
    if (holder !== who) return;
    holder = null; pin.classList.remove('held'); section.style.zIndex = ''; pin.style.transform = '';
  };
  const inside = (el) => { const r = el.getBoundingClientRect(); return r.top < 0 && r.bottom > innerHeight; };
  entry?.addEventListener('pass', (e) => {
    const p = e.detail;
    if (p > .3 && p < 1 && inside(entry)) hold('in', slideX(p)); else letGo('in');
  });

  /* ---------- leaving: the finished drawing lifts off the easel and the bench slides away under it ----------
     A blank sheet takes the drawing's place on the easel, ready for the next one. The flying drawing (in the
     5 → 6 pass) is a copy of this one, in the colours the visitor picked, with their name on the sign. */
  const exitEl = document.getElementById('benchExit');
  const fly = exitEl?.querySelector('.pfly-drawing');
  const blank = document.createElement('div');
  blank.className = 'bench-blank'; blank.setAttribute('aria-hidden', 'true');
  blank.style.cssText = pct(629, 364, 418, 362);
  const SHEET = [[651, 365], [1028, 365], [1046, 725], [1006, 725], [1006, 708], [657, 708], [657, 725], [630, 725]];
  blank.style.clipPath = `polygon(${SHEET.map(([x, y]) => `${((x - 629) / 418 * 100).toFixed(2)}% ${((y - 364) / 362 * 100).toFixed(2)}%`).join(',')})`;
  mover.after(blank);
  const copyDrawing = () => {
    if (!fly) return;
    fly.querySelector('.pfly-copy')?.remove();
    const wrap = document.createElement('div');
    wrap.className = section.className;
    ['film-next', 'here', 'lifted'].forEach((c) => wrap.classList.remove(c));
    wrap.classList.add('pfly-copy');
    wrap.dataset.step = section.dataset.step;
    wrap.style.setProperty('--paint', section.style.getPropertyValue('--paint'));
    const box = boxEl.cloneNode(true);
    box.querySelectorAll('button, canvas, .bench-blank, .bench-notes, .bubble').forEach((el) => el.remove());
    [box, ...box.querySelectorAll('[id]')].forEach((el) => el.removeAttribute('id'));
    box.style.setProperty('--s', (fly.offsetWidth / 414).toFixed(4)); // its own picture scale, at the card's size
    wrap.append(box); fly.append(wrap); fly.classList.add('has-copy');
  };
  let copied = false;
  exitEl?.addEventListener('pass', (e) => {
    const p = e.detail;
    if (p > 0 && !copied) { copyDrawing(); copied = true; }
    if (p <= 0 || p >= 1) { copied = false; fly?.querySelector('.pfly-copy')?.remove(); fly?.classList.remove('has-copy'); } // made again next time, in whatever colours it has then
    const on = p > 0 && p < 1 && inside(exitEl);
    section.classList.toggle('lifted', on && p > .06);
    if (on) hold('out', Math.min(0, slideX(p) - 1)); // one screen left of the stage coming in, so they slide as one strip
    else letGo('out');
  });
  addEventListener('scroll', () => {
    if (holder === 'in' && entry && !inside(entry)) letGo('in');
    if (holder === 'out' && exitEl && !inside(exitEl)) { letGo('out'); section.classList.remove('lifted'); }
  }, { passive: true });
})();
