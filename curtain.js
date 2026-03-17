/* Scene 6: the stage (the curtain).
   Pull the gold tassel (drag it down, or tap it) and the velvet parts to show an empty page on stage.
   Each of the five lanterns lights one part of that page: the headline (with the visitor's name),
   their own photo, prices, proof, and one clear button. Light all five and it's opening night. */
(() => {
  const section = document.getElementById('curtain');
  if (!section) return;
  const stage = document.getElementById('curStage');
  const boxEl = document.getElementById('curBox');
  const bubble = document.getElementById('curBubble');
  const parts = [...section.querySelectorAll('.mini-part')];
  const glows = [...section.querySelectorAll('.lantern-glow')];
  const items = [...section.querySelectorAll('#curList li')];
  const sound = window.FogSound || { play() {} };
  const IW = 1536, IH = 1024;
  const pct = (x, y, w, h) => `left:${x / IW * 100}%;top:${y / IH * 100}%;width:${w / IW * 100}%;height:${h / IH * 100}%`;

  /* ---------- the visitor's name on the little page ---------- */
  const paintName = (n) => {
    const v = (n || '').trim() || 'Your business';
    document.getElementById('miniName1').textContent = v;
    document.getElementById('miniName2').textContent = v;
  };
  try { paintName(localStorage.getItem('fogline-name')); } catch (e) { paintName(''); }
  document.addEventListener('fogline-name', (e) => paintName(e.detail));

  /* ---------- notes ---------- */
  let timer = 0;
  const note = (html, ix, iy, ms = 3000) => {
    bubble.querySelector('p').innerHTML = html; bubble.hidden = false;
    bubble.style.animation = 'none'; void bubble.offsetWidth; bubble.style.animation = '';
    const br = boxEl.getBoundingClientRect(), sr = stage.getBoundingClientRect(), s = br.width / IW;
    const px = br.left - sr.left + ix * s, py = br.top - sr.top + iy * s;
    const sw = stage.clientWidth, bw = Math.min(bubble.offsetWidth, sw - 24), left = px > sw * .6;
    bubble.style.left = Math.max(12, Math.min(sw - bw - 12, left ? px - bw - 16 : px + 16)) + 'px';
    bubble.style.top = Math.max(12, Math.min(stage.clientHeight - bubble.offsetHeight - 12, py - bubble.offsetHeight / 2)) + 'px';
    clearTimeout(timer); timer = setTimeout(() => { bubble.hidden = true; }, ms);
  };

  /* ---------- the curtain ---------- */
  let open = false;
  const openCurtain = (x) => {
    if (open) return;
    open = true;
    section.classList.remove('peek'); section.classList.add('open');
    sound.play('whoosh', { x, gain: .7 }); sound.play('creak', { x, delay: .15, gain: .4 });
    note('An empty stage. Every page starts like this. Now light the lanterns.', 1074, 820);
  };
  const tassel = document.createElement('button');
  tassel.type = 'button'; tassel.className = 'cur-hit tassel'; tassel.style.cssText = pct(1128, 262, 80, 380);
  tassel.setAttribute('aria-label', 'Pull the tassel to open the curtain');
  let startY = null, moved = false;
  tassel.addEventListener('pointerdown', (e) => { startY = e.clientY; moved = false; try { tassel.setPointerCapture(e.pointerId); } catch (err) {} });
  tassel.addEventListener('pointermove', (e) => {
    if (startY === null || open) return;
    const dy = e.clientY - startY;
    if (dy > 6) { moved = true; section.classList.add('peek'); }
    if (dy > 40) openCurtain(e.clientX);
  });
  tassel.addEventListener('pointerup', (e) => { if (!open && (!moved || e.clientY - startY > 10)) openCurtain(e.clientX); startY = null; section.classList.remove('peek'); });
  tassel.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCurtain(); } });
  boxEl.append(tassel);

  /* ---------- the lanterns ---------- */
  const lit = new Set();
  const lines = [
    'The headline. Your name, and the one line people repeat on the drive home.',
    'Your own photos. Customers can smell stock pictures from across the street.',
    'Prices, out in the open. Hiding them is how you lose the people ready to buy.',
    'Proof. One real sentence from a customer beats a page of adjectives.',
    'One clear button. Not five. The one thing you want them to do next.',
  ];
  const finish = () => {
    sound.play('bell', { gain: .45 });
    document.getElementById('curDone').hidden = false;
    note('Opening night. That’s every page we make: five lanterns, all lit. <a href="#start">Yours next →</a>', 1074, 820);
  };
  [742, 826, 909, 992, 1074].forEach((cx, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'cur-hit'; b.style.cssText = pct(cx - 41, 736, 82, 150);
    b.setAttribute('aria-label', `Lantern ${i + 1}: ${items[i].textContent}`);
    b.addEventListener('click', (e) => {
      if (!open) openCurtain(e.clientX);
      const on = !lit.has(i);
      on ? lit.add(i) : lit.delete(i);
      glows[i].classList.toggle('on', on); parts[i].classList.toggle('on', on); items[i].classList.toggle('on', on);
      sound.play(on ? 'chime' : 'tick', { x: e.clientX, gain: on ? .4 + i * .05 : .5 });
      if (on && lit.size === 5) setTimeout(finish, 600);
      else if (on) note(lines[i], cx, 760);
      else document.getElementById('curDone').hidden = true;
    });
    boxEl.append(b);
  });

  /* ---------- the Keeper ---------- */
  const owl = document.createElement('button');
  owl.type = 'button'; owl.className = 'cur-hit'; owl.style.cssText = pct(1205, 495, 245, 420); owl.setAttribute('aria-label', 'The Keeper');
  owl.addEventListener('click', (e) => {
    sound.play('hoot', { x: e.clientX });
    const left = 5 - lit.size;
    note(!open ? 'The cord, on the right. Give it a pull.' : left ? `${left} lantern${left > 1 ? 's' : ''} still dark. A page with a piece missing is a page people forget.` : 'All lit. I brought my own lantern, just in case.', 1290, 600);
  });
  boxEl.append(owl);
})();
