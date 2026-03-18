/* Scene 7: the box office.
   Pinned like the stage, and the scroll runs it: the crank turns as you scroll, one turn for every line the
   ticket prints, each line with its own price. Then a coin drops in for Care, and the stamp reserves it.
   The dial on the machine, or the two tabs on the ticket, pick the plan. Dragging the crank round scrolls the
   page, so turning it yourself and scrolling are the same thing.
   On phones (and with reduced motion) nothing is pinned: the ticket prints by itself when the machine comes into view.
   Arriving, the live box office is held still under the velvet; leaving, it slides away to the logbook while the
   ticket is torn off and carried over. */
(() => {
  const section = document.getElementById('ticket');
  if (!section) return;
  const pin = section.querySelector('.tm-pin');
  const stage = document.getElementById('tmStage');
  const boxEl = document.getElementById('tmBox');
  const bubble = document.getElementById('tmBubble');
  const ticket = document.getElementById('tmTicket');
  const paper = document.getElementById('tmPaper');
  const ink = document.getElementById('tmInk');
  const cta = document.getElementById('tmCta');
  const mover = document.getElementById('tmMove');
  const items = [...document.querySelectorAll('#tmSteps li')];
  const tabs = [...section.querySelectorAll('.tm-plans button')];
  const sound = window.FogSound || { play() {} };
  const IW = 1536, IH = 1024, TAU = Math.PI * 2;
  const pct = (x, y, w, h) => `left:${x / IW * 100}%;top:${y / IH * 100}%;width:${w / IW * 100}%;height:${h / IH * 100}%`;
  const esc = (v) => v.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const still = () => document.documentElement.classList.contains('film-still');
  const narrow = () => innerWidth <= 760 || innerWidth / innerHeight < 1.2;
  const pinned = () => !still() && !narrow();
  let name = '';
  try { name = (localStorage.getItem('fogline-name') || '').trim(); } catch (e) {}
  document.addEventListener('fogline-name', (e) => { name = (e.detail || '').trim(); render(); });
  new ResizeObserver(() => boxEl.style.setProperty('--s', (boxEl.clientWidth / IW).toFixed(4))).observe(boxEl);

  /* ---------- the two plans, line for line the same as the pricing section ---------- */
  const PLANS = {
    landing: { title: 'Landing', no: '0001', sub: 'One page · built to convert', price: '$3,370', lines: [
      ['Discovery & positioning', '$480'], ['Copywriting', '$860'], ['Art direction & imagery', '$1,140'],
      ['Build, motion & mobile', '$690'], ['Launch, search & analytics', '$200']] },
    flagship: { title: 'Flagship', no: '0002', sub: 'Up to five pages · interactive centerpiece', price: '$8,140', lines: [
      ['Discovery & brand positioning', '$920'], ['Long-form copy, 5 pages', '$1,640'], ['Identity, art direction & imagery', '$2,380'],
      ['Interactive centerpiece & build', '$2,160'], ['Integrations & conversion setup', '$540'], ['Launch, search & analytics', '$500']] },
  };
  let plan = 'landing', printed = 0, care = false, stamped = false;
  const rows = () => {
    const p = PLANS[plan];
    return [
      ['h', 'Fogline Studio'], ['h', 'Seattle · Bellevue · Redmond'], ['rule'],
      ['h big', `${p.title} No. ${p.no}`], ['h', p.sub], ['rule'],
      ...p.lines.map(([a, b]) => ['', a, b]),
      ['rule'], ['total', 'Total', p.price], ['note', 'Every line is real work. Thank you for checking.'],
    ];
  };
  const total = () => rows().length;
  function render(fresh = -1) {
    const r = rows().slice(0, printed);
    if (!r.length) ticket.innerHTML = '<p class="tm-empty">Your ticket prints here. Turn the crank.</p>';
    else {
      ticket.innerHTML = r.map(([c, a, b], i) => { const n = i === fresh ? ' new' : ''; return c === 'rule' ? `<div class="tm-row rule${n}"></div>`
        : `<p class="tm-row ${c}${n}">${b ? `<span>${esc(a)}</span><span>${esc(b)}</span>` : esc(a)}</p>`; }).join('')
        + (care && printed >= total() ? '<p class="tm-row tm-care"><span>Care, monthly · optional</span><span>$54/mo</span></p>' : '')
        + (stamped && printed >= total() ? `<p class="tm-stamp">Reserved<br>${esc(name || 'for you')}</p>` : '');
    }
    const k = printed / total();
    paper.style.height = (12.7 + k * 13.5) + '%';
    section.classList.toggle('inked', printed > 0);
    ink.style.top = `calc(72% + ${(12.7 + k * 13.5) * .55}%)`;
  }

  /* ---------- notes ---------- */
  let timer = 0;
  const note = (html, ix, iy, ms = 3200) => {
    bubble.querySelector('p').innerHTML = html; bubble.hidden = false;
    bubble.style.animation = 'none'; void bubble.offsetWidth; bubble.style.animation = '';
    const br = boxEl.getBoundingClientRect(), sr = stage.getBoundingClientRect(), s = br.width / IW;
    const px = br.left - sr.left + ix * s, py = br.top - sr.top + iy * s;
    const sw = stage.clientWidth, bw = Math.min(bubble.offsetWidth, sw - 24), left = px > sw * .6;
    bubble.style.left = Math.max(12, Math.min(sw - bw - 12, left ? px - bw - 16 : px + 16)) + 'px';
    bubble.style.top = Math.max(12, Math.min(stage.clientHeight - bubble.offsetHeight - 12, py - bubble.offsetHeight / 2)) + 'px';
    clearTimeout(timer); timer = setTimeout(() => { bubble.hidden = true; }, ms);
  };

  /* ---------- printing, Care, the stamp ---------- */
  let printTimer = 0;
  const setPrinted = (n, x) => {
    n = clamp(Math.round(n), 0, total());
    if (n === printed) return;
    const more = n > printed;
    printed = n;
    render(more ? n - 1 : -1);
    if (!more) return;
    section.classList.add('printing');
    clearTimeout(printTimer); printTimer = setTimeout(() => section.classList.remove('printing'), 450);
    sound.play('tick', { x, gain: .4 });
    if (n === total()) sound.play('chime', { x, delay: .2, gain: .4 });
  };
  const setCare = (on, loud) => {
    if (care === on) return;
    care = on;
    section.classList.toggle('coined', on);
    if (on && loud) { sound.play('clink', { delay: .62, gain: .55 }); sound.play('clink', { delay: .74, gain: .3 }); sound.play('bell', { delay: .95, gain: .18 }); }
    render();
  };
  const setStamp = (on, loud) => {
    if (stamped === on) return;
    stamped = on;
    ink.textContent = 'RESERVED';
    ink.classList.toggle('on', on);
    section.classList.toggle('stamped', on);
    cta.hidden = !on;
    if (on && loud) sound.play('clunk', { gain: .8 });
    render();
  };

  /* ---------- the plan ---------- */
  const paintDial = () => {
    section.classList.toggle('flagship', plan === 'flagship');
    document.getElementById('dialL').classList.toggle('on', plan === 'landing');
    document.getElementById('dialR').classList.toggle('on', plan === 'flagship');
    document.getElementById('dialPrice').textContent = PLANS[plan].price;
    tabs.forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.plan === plan)));
    cta.dataset.preset = plan;
    cta.textContent = `Start with ${PLANS[plan].title} →`;
  };
  paintDial();
  const add = (cls, label, b, fn) => {
    const [x, y, w, h] = b;
    const el = document.createElement('button');
    el.type = 'button'; el.className = 'tm-hit ' + cls; el.style.cssText = pct(x, y, w, h);
    el.dataset.label = label; el.setAttribute('aria-label', label);
    if (fn) el.addEventListener('click', (e) => fn(e, x + w / 2, y + h / 2));
    boxEl.append(el);
    return el;
  };
  add('', 'Dial · pick a plan', [878, 484, 188, 188], (e, cx, cy) => {
    plan = plan === 'landing' ? 'flagship' : 'landing';
    paintDial(); reset();
    sound.play('clunk', { x: e.clientX, gain: .5 });
    note(plan === 'flagship' ? 'Flagship: up to five pages and an interactive centerpiece, like the scenes on this site.' : 'Landing: one page that makes you the obvious choice.', cx, cy);
  });

  /* ---------- the crank: drag it round, or click ---------- */
  const crank = add('crank', 'Crank · turn to print', [1192, 500, 290, 240]);
  const AX = 1222, AY = 596;
  let last = null, acc = 0, dragged = false;
  const angle = (e) => {
    const r = boxEl.getBoundingClientRect(), s = r.width / IW;
    return Math.atan2(e.clientY - (r.top + AY * s), e.clientX - (r.left + AX * s));
  };
  crank.addEventListener('pointerdown', (e) => { last = angle(e); acc = 0; dragged = false; try { crank.setPointerCapture(e.pointerId); } catch (err) {} });
  crank.addEventListener('pointermove', (e) => {
    if (last === null) return;
    const a = angle(e); let d = a - last; last = a;
    if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
    acc += Math.abs(d);
    if (acc > .2) dragged = true;
    while (acc > Math.PI / 3) { acc -= Math.PI / 3; if (printed % 3 === 0) sound.play('creak', { x: e.clientX, gain: .15 }); printLine(e.clientX); }
  });
  const up = (e) => {
    if (last !== null && !dragged) { printLine(e.clientX); printLine(e.clientX); printLine(e.clientX); }
    last = null;
  };
  crank.addEventListener('pointerup', up);
  crank.addEventListener('pointercancel', () => { last = null; });
  crank.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); printLine(); printLine(); printLine(); } });

  /* ---------- coin, stamp, and the rest ---------- */
  add('', 'Coin slot · add Care', [1116, 382, 74, 62], (e, cx, cy) => {
    care = !care;
    sound.play(care ? 'pop' : 'tick', { x: e.clientX }); if (care) sound.play('bell', { x: e.clientX, delay: .18, gain: .25 });
    render();
    note(care ? 'Care: $54 a month after launch. Hosting, upkeep, and any update you text us, usually done within a business day.' : 'Care taken off. You can add it any time.', cx, cy);
  });
  add('', 'Stamp · reserve it', [1118, 262, 80, 124], (e, cx, cy) => {
    if (printed < rows().length) { note('Print the whole ticket first. Turn the crank.', cx, cy); sound.play('tick', { x: e.clientX }); return; }
    stamped = true;
    sound.play('clunk', { x: e.clientX, gain: .8 });
    ink.textContent = 'RESERVED'; ink.classList.add('on');
    cta.hidden = false;
    render();
    note(`Stamped${name ? ` for <b>${esc(name)}</b>` : ''}. Nothing is charged until you’ve seen your page and love it.`, cx, cy);
  });
  add('', 'Card slot', [926, 398, 162, 34], (e, cx, cy) => {
    sound.play('page', { x: e.clientX });
    note('Different budget? Slip us your number. We’d rather scope something smart together than lose a good business over a figure. <a href="#start">Tell us →</a>', cx, cy);
  });
  add('', 'Bulb', [820, 280, 92, 136], (e, cx, cy) => { sound.play('hum', { x: e.clientX, gain: .5 }); note('It lights up while it prints. No hidden lines, no surprise fees.', cx, cy); });
  add('', 'The Keeper', [955, 80, 165, 300], (e, cx, cy) => { sound.play('hoot', { x: e.clientX }); note('A traditional agency would charge well into five figures for this and take months. We show our sums.', cx, cy); });
  add('', 'Lamp', [1215, 0, 321, 190], (e, cx, cy) => {
    const off = section.classList.toggle('lamp-off');
    sound.play('clunk', { x: e.clientX, gain: .5 });
    note(off ? 'Lamp off. The prices are still there in the dark. That’s the point.' : 'Lamp on.', cx, cy);
  });
  render();
})();
