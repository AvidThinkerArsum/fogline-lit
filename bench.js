/* Scene 4: the workbench.
   Five tools, five steps of how we build. Each one does something to the pencil drawing of a shop:
   the tea (we listen), the pencil writes the visitor's name on the sign (we draft), the paint pots
   colour it in, as often as you like (we refine), the bulb lights the windows (we launch), and the
   scissors keep the little window sign up to date (we keep it sharp). */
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
  const dots = [...panel.querySelectorAll('.bench-dots li')];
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

  /* ---------- the panel ---------- */
  const done = new Set();
  const show = (k, h, p, t = '') => {
    $('benchK').textContent = k; $('benchH').textContent = h; $('benchP').innerHTML = p; $('benchT').textContent = t;
    panel.classList.remove('pop'); void panel.offsetWidth; panel.classList.add('pop');
  };
  const finish = (i, btn) => {
    done.add(i); btn.classList.add('done');
    dots.forEach((d, j) => d.classList.toggle('on', done.has(j)));
    if (done.size === 5) setTimeout(() => {
      sound.play('bell', { gain: .45 });
      show('All five · done', 'That’s the whole process.',
        `You did step one: the tea. We did the rest. ${name ? `<b>${esc(name)}</b> has` : 'Your shop has'} a sign, colour, lights on, and someone keeping it sharp. <a href="#start">Start with a call →</a>`);
    }, 1900);
  };

  /* ---------- the five tools ---------- */
  const updates = ['Open', 'New hours', 'Fresh photos', 'Winter menu', 'Now booking', 'Open late'];
  let upd = 0;
  const paints = { rust: '#c4542a', blue: '#2f69b0', green: '#4f7d22' };
  const tools = [
    { i: 0, label: 'Tea · we listen', b: [322, 552, 230, 166], act: (x) => {
      sound.play('water', { x, gain: .6 });
      show('01 / 05 · You', 'We listen.', 'A 30-minute call over tea and a short questionnaire: your offer, your customers, the questions they always ask, the photos on your phone. That’s all we need from you.', 'Day 1');
    } },
    { i: 1, label: 'Pencil · we draft', b: [168, 768, 284, 96], act: (x) => {
      sound.play('page', { x }); sound.play('page', { x, delay: .35, gain: .7 }); sound.play('page', { x, delay: .7, gain: .5 });
      drawSign();
      show('02 / 05 · Us', 'We draft. For real.', `Not a mood board, a working page on a private link with real words for your customers. ${name ? 'Your name is on the sign already.' : 'Type your business name at the top of the page and it goes on the sign.'}`, 'Often the same day');
    } },
    ...Object.entries(paints).map(([k, c], j) => ({ i: 2, paint: k, label: `${k === 'rust' ? 'Rust' : k === 'blue' ? 'Blue' : 'Green'} paint · we refine`, b: [674 + j * 70, 760, 66, 76], act: (x) => {
      sound.play('pop', { x }); sound.play('water', { x, delay: .05, gain: .35 });
      section.style.setProperty('--paint', c);
      section.classList.add('painted');
      if (!drawn) drawSign();
      show('03 / 05 · Us', 'We refine, without limit.', 'Change a word, a colour, a whole section. Try the other pots: unlimited rounds until you’d be proud to send it to your toughest customer.', 'Until you love it');
    } })),
    { i: 3, label: 'Bulb · we launch', b: [922, 766, 122, 86], act: (x) => {
      const on = !section.classList.contains('lit');
      section.classList.toggle('lit', on);
      sound.play(on ? 'hum' : 'clunk', { x, gain: .6 });
      if (on) show('04 / 05 · Us', 'We launch.', 'Your domain, fast loading, search basics, analytics, and a contact form that lands in your inbox. Lights on, tested on every phone your customers carry.', 'Launch day');
    } },
    { i: 4, label: 'Scissors · we keep it sharp', b: [1058, 766, 400, 96], act: (x) => {
      sound.play('squeak', { x, gain: .5 }); sound.play('tick', { x, delay: .12 });
      if (section.classList.contains('sharp')) upd = (upd + 1) % updates.length;
      section.classList.add('sharp');
      tagText.textContent = updates[upd];
      tag.classList.remove('swing'); void tag.getBoundingClientRect(); tag.classList.add('swing');
      show('05 / 05 · Us', 'We keep it sharp.', 'New prices, seasonal hours, a fresh photo. Text us, it’s done. Snip again to send another update.', 'Every month after');
    } },
  ];
  tools.forEach((t) => {
    const [x, y, w, h] = t.b;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'bench-hit tool'; b.style.cssText = pct(x, y, w, h);
    b.dataset.label = t.label; b.setAttribute('aria-label', t.label);
    b.addEventListener('click', (e) => {
      t.act(e.clientX);
      const twin = t.paint ? [...boxEl.querySelectorAll('.tool')].filter((o) => o.dataset.label.includes('paint')) : [b];
      twin.forEach((o) => o.classList.add('done'));
      finish(t.i, b);
    });
    boxEl.append(b);
  });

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
  const extras = [
    { label: 'Round window', b: [905, 20, 440, 440], act: (x) => { sound.play('foghorn', { x, gain: .35 }); return 'That’s the lighthouse from the top of the page. We work where we can see it.'; } },
    { label: 'Lamp', b: [694, 0, 284, 306], act: (x) => {
      const off = section.classList.toggle('lamp-off');
      sound.play('clunk', { x, gain: .6 });
      return off ? 'Lamp off. Good thing the windows have their own light, if you’ve launched.' : 'Lamp on. Back to work.';
    } },
    { label: 'The Keeper', b: [1140, 340, 165, 280], act: (x) => { sound.play('hoot', { x }); return 'I sit on the thread. Every page is stitched by hand, even the parts AI helps with.'; } },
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
  const letGo = () => { pin.classList.remove('held'); section.style.zIndex = ''; pin.style.transform = ''; };
  entry?.addEventListener('pass', (e) => {
    const er = entry.getBoundingClientRect(), p = e.detail;
    const on = p > .3 && p < 1 && er.top < 0 && er.bottom > innerHeight;
    if (!on) { letGo(); return; }
    pin.classList.add('held');
    section.style.zIndex = 2; // over what's underneath, under the flying card
    pin.style.transform = `translateX(${(slideX(p) * 100).toFixed(2)}vw)`;
  });
  addEventListener('scroll', () => {
    if (!pin.classList.contains('held') || !entry) return;
    const er = entry.getBoundingClientRect();
    if (er.top >= 0 || er.bottom <= innerHeight) letGo();
  }, { passive: true });
})();
