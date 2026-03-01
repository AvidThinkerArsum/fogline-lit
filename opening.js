/* Scene 8: opening night.
   The street at night with the visitor's shop lit in the middle. Little lantern-carriers walk along
   the cobbles; they hurry past the grey shops and most of them turn in at yours. The door opens the
   contact form. */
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
  const IW = 1536, IH = 1024;
  const pct = (x, y, w, h) => `left:${x / IW * 100}%;top:${y / IH * 100}%;width:${w / IW * 100}%;height:${h / IH * 100}%`;
  const esc = (v) => v.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  let name = '';
  try { name = (localStorage.getItem('fogline-name') || '').trim(); } catch (e) {}
  const paintName = () => {
    const el = document.getElementById('onSign');
    el.textContent = name || 'Your shop';
  };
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

  /* ---------- the walkers ---------- */
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, S = 1;
  const size = () => {
    const r = boxEl.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    W = r.width; H = r.height; S = W / IW;
    canvas.width = W * d; canvas.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    boxEl.style.setProperty('--s', S.toFixed(4));
  };
  new ResizeObserver(size).observe(boxEl);
  const DOOR = 862, FRONT = 790;
  let visitors = 0, hurry = 0;
  const people = [];
  const spawn = () => {
    const fromLeft = Math.random() < .5;
    people.push({
      x: fromLeft ? -30 : IW + 30, y: 842 + Math.random() * 34, dir: fromLeft ? 1 : -1,
      v: 38 + Math.random() * 22, phase: Math.random() * 6, h: 30 + Math.random() * 8,
      turn: Math.random() < .72, state: 'walk', a: 1, hue: Math.random() < .5 ? '#2a3046' : '#3a2f2a',
    });
  };
  for (let i = 0; i < 5; i++) { spawn(); people[i].x = 100 + Math.random() * 1300; }
  let last = performance.now(), nextSpawn = 0, visible = false;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(stage);
  const draw = (t) => {
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    requestAnimationFrame(draw);
    if (!visible || !W) return;
    nextSpawn -= dt;
    if (nextSpawn <= 0 && people.length < 14) { spawn(); nextSpawn = 1.2 + Math.random() * 1.8; }
    hurry = Math.max(0, hurry - dt);
    ctx.clearRect(0, 0, W, H);
    people.sort((a, b) => a.y - b.y);
    for (let i = people.length - 1; i >= 0; i--) {
      const p = people[i];
      const fast = hurry > 0 && Math.abs(p.x - DOOR) > 260 ? 2.2 : 1;
      if (p.state === 'walk') {
        p.x += p.dir * p.v * dt * fast;
        if (p.turn && Math.abs(p.x - DOOR) < 6) p.state = 'in';
        if (p.x < -60 || p.x > IW + 60) { people.splice(i, 1); continue; }
      } else {
        p.y += (FRONT - p.y) * dt * 2.2; p.a -= dt * .9; p.x += (DOOR - p.x) * dt * 3;
        if (p.a <= 0) {
          people.splice(i, 1); visitors++;
          count.textContent = `${visitors} visitor${visitors === 1 ? '' : 's'} tonight${visitors >= 12 ? ' · all of them at yours' : ''}`;
          continue;
        }
      }
      p.phase += dt * 8;
      const x = p.x * S, y = p.y * S, h = p.h * S, bob = Math.sin(p.phase) * 1.2 * S;
      const sc = 1.9 * (.85 + (p.y - 830) / 220);
      ctx.globalAlpha = Math.max(0, p.a);
      // shadow
      ctx.fillStyle = 'rgba(0,0,0,.35)';
      ctx.beginPath(); ctx.ellipse(x, y, 7 * S * sc, 2.4 * S * sc, 0, 0, 7); ctx.fill();
      // body and head
      ctx.fillStyle = p.hue;
      ctx.beginPath(); ctx.roundRect(x - 5 * S * sc, y - h * sc + bob, 10 * S * sc, h * .78 * sc, 4 * S * sc); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y - h * sc - 4 * S * sc + bob, 5 * S * sc, 0, 7); ctx.fill();
      // lantern glow
      const lx = x + p.dir * 9 * S * sc, ly = y - h * .45 * sc + bob;
      const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, 16 * S * sc);
      g.addColorStop(0, 'rgba(255,225,150,.95)'); g.addColorStop(.25, 'rgba(255,190,90,.5)'); g.addColorStop(1, 'rgba(255,170,60,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, ly, 16 * S * sc, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
  if (!reduced) requestAnimationFrame(draw);

  /* ---------- clickable parts ---------- */
  const add = (label, b, fn) => {
    const [x, y, w, h] = b;
    const el = document.createElement('button');
    el.type = 'button'; el.className = 'sc-hit'; el.style.cssText = pct(x, y, w, h);
    el.dataset.label = label; el.setAttribute('aria-label', label);
    el.addEventListener('click', (e) => fn(e, x + w / 2, y + h / 2));
    boxEl.append(el);
  };
  const grey = ['Welcome to our website.', 'We are a family business serving the community.', 'Quality you can trust.', 'Click here to learn more.', 'Your satisfaction is our priority.', 'Under construction since 2019.'];
  [[20, 210], [215, 410], [415, 605], [935, 1130], [1135, 1325], [1330, 1520]].forEach(([x0, x1], i) => {
    add('A grey shop', [x0, 330, x1 - x0, 480], (e, cx) => {
      sound.play('tick', { x: e.clientX, gain: .5 });
      hurry = 3;
      note(`“${grey[i]}” Everyone walks a little faster past this one.`, cx, 560);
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
  add('Lamppost', [474, 506, 80, 360], (e, cx, cy) => {
    const off = section.classList.toggle('lamp-off');
    sound.play('clunk', { x: e.clientX, gain: .5 });
    note(off ? 'Street lamp off. They still find yours. Your window does the work.' : 'Lamp back on.', cx, cy);
  });
  add('The Keeper', [930, 684, 96, 152], (e, cx, cy) => {
    sound.play('hoot', { x: e.clientX });
    note(`${visitors ? `${visitors} so far tonight. ` : ''}I just hold the lantern. The page does the rest.`, cx, cy);
  });
  add('The lighthouse', [1250, 80, 90, 90], (e, cx, cy) => {
    section.classList.remove('beam'); void section.offsetWidth; section.classList.add('beam');
    sound.play('foghorn', { x: e.clientX, gain: .35 });
    note('The lighthouse from the top of the page. It found you in the fog; now look where you are.', cx, cy + 40);
  });
  add('Your door · come in', [826, 626, 74, 178], () => {
    sound.play('creak', { gain: .5 }); sound.play('bell', { delay: .25, gain: .4 });
    document.getElementById('start')?.scrollIntoView({ behavior: 'smooth' });
  });
})();
