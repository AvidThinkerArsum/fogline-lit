(() => {
  const osReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const paused = document.documentElement.dataset.motion === 'off';
  const reduced = osReduced || paused;
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---------- Nav state ---------- */
  const nav = document.getElementById('nav');
  const onNav = () => nav.classList.toggle('scrolled', scrollY > 40);
  addEventListener('scroll', onNav, { passive: true }); onNav();

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
  /* ---------- Hero headline condenses out of the fog, letter by letter ---------- */
  const title = document.querySelector('.hero-title');
  if (title && !reduced) {
    title.setAttribute('aria-label', title.textContent.replace(/\s+/g, ' ').trim());
    title.classList.remove('reveal');
    const plain = title.innerHTML;
    let line = 0;
    const split = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((word) => {
            if (!word) return;
            if (/^\s+$/.test(word)) { frag.append(' '); return; }
            const w = document.createElement('span'); w.className = 'mist-word'; w.setAttribute('aria-hidden', 'true');
            [...word].forEach((ch) => {
              const c = document.createElement('span'); c.className = 'mist'; c.textContent = ch;
              // each letter starts somewhere in the fog and drifts into place
              c.style.setProperty('--d', (line * .22 + Math.random() * .9).toFixed(2) + 's');
              c.style.setProperty('--x', ((Math.random() - .5) * 60).toFixed(1) + 'px');
              c.style.setProperty('--y', ((Math.random() - .3) * 40).toFixed(1) + 'px');
              w.append(c);
            });
            frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) {
          split(n);
          if (n.parentNode === title) line++;
        }
      });
    };
    split(title);
    // Some browsers (Safari especially) can leave a letter half-blurred after the effect.
    // When it's over, swap the letters back for the plain headline, keeping any business name.
    setTimeout(() => {
      const was = document.getElementById('yours');
      const text = was?.textContent, named = was?.classList.contains('named');
      title.innerHTML = plain;
      const now = document.getElementById('yours');
      if (now && text) { now.textContent = text; now.classList.toggle('named', !!named); }
    }, 4600);
  }
  // the rest of the hero arrives once the headline has mostly formed
  setTimeout(() => document.querySelector('.hero .eyebrow')?.classList.add('in'), 60);
  setTimeout(() => document.querySelectorAll('.hero .reveal').forEach((el) => el.classList.add('in')), reduced ? 60 : 1700);

  /* ---------- Work filter tabs ---------- */
  const tabs = document.querySelectorAll('.tabs [role=tab]');
  const cards = document.querySelectorAll('.card');
  tabs.forEach((tab) => tab.addEventListener('click', () => {
    tabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
    const f = tab.dataset.filter;
    cards.forEach((c) => {
      const show = f === 'all' || c.dataset.cat === f || c.dataset.cat === 'yours';
      c.classList.toggle('hide', !show);
    });
  }));

  /* ---------- Demo cards: 3D tilt ---------- */
  if (!reduced && matchMedia('(hover: hover)').matches) {
    cards.forEach((c) => {
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.classList.add('tilting');
        c.style.transform = `rotateX(${(.5 - y) * 9}deg) rotateY(${(x - .5) * 11}deg) translateY(-4px)`;
        c.style.setProperty('--mx', (x * 100) + '%'); c.style.setProperty('--my', (y * 100) + '%');
      });
      c.addEventListener('pointerleave', () => { c.classList.remove('tilting'); c.style.transform = ''; });
    });
  }

  /* ---------- Live preview modal ---------- */
  const modal = document.getElementById('modal');
  const frameEl = document.getElementById('modalFrame');
  document.querySelectorAll('.card-hit[data-url]').forEach((b) => b.addEventListener('click', () => {
    const url = b.dataset.url;
    if (innerWidth < 760 || !modal.showModal) { open(url, '_blank', 'noopener'); return; }
    document.getElementById('modalTitle').textContent = b.dataset.name + ' — live';
    document.getElementById('modalOpen').href = url;
    frameEl.src = url;
    modal.showModal();
  }));
  const closeModal = () => { modal.close(); };
  document.getElementById('modalClose').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  modal.addEventListener('close', () => { frameEl.src = 'about:blank'; });

  /* ---------- Process: stacked cards recede as the next one arrives ---------- */
  const steps = [...document.querySelectorAll('.step')];
  const onStack = () => {
    if (reduced) return;
    steps.forEach((card, i) => {
      const next = steps[i + 1];
      if (!next) { card.style.transform = ''; card.style.filter = ''; return; }
      const top = card.getBoundingClientRect().top;
      const nTop = next.getBoundingClientRect().top;
      // 0 when the next card is a full screen away, 1 when it has landed on top
      const p = Math.min(1, Math.max(0, 1 - (nTop - top) / innerHeight));
      card.style.transform = `scale(${1 - p * 0.06}) translateY(${-p * 18}px)`;
      card.style.filter = `brightness(${1 - p * 0.45}) saturate(${1 - p * 0.3})`;
    });
  };
  let stackRaf = 0;
  addEventListener('scroll', () => { if (!stackRaf) stackRaf = requestAnimationFrame(() => { stackRaf = 0; onStack(); }); }, { passive: true });
  addEventListener('resize', onStack); onStack();

  /* ---------- Contact form ---------- */
  const form = document.getElementById('form');
  const status = document.getElementById('formStatus');
  const presets = { free: 'Free first screen', landing: 'Landing — $3,370', flagship: 'Flagship — $8,140', budget: 'Different budget' };
  document.querySelectorAll('[data-preset]').forEach((a) => a.addEventListener('click', () => {
    const val = presets[a.dataset.preset];
    const input = form.querySelector(`input[name=interest][value="${val}"]`);
    if (input) input.checked = true;
    if (a.dataset.preset === 'free') setTimeout(() => form.website.focus({ preventScroll: true }), 700);
  }));

  // Submissions are delivered to the studio inbox by FormSubmit (formsubmit.co). The address is the
  // form's FormSubmit alias, so the inbox's email address never appears in the page.
  const ENDPOINT = 'https://formsubmit.co/ajax/424bb0c8ddb4e46b3795e768ec0223ff';

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    let ok = true;
    ['name', 'business', 'email'].forEach((n) => {
      const el = form[n]; const bad = !el.value.trim() || (n === 'email' && !/^\S+@\S+\.\S+$/.test(el.value));
      el.classList.toggle('invalid', bad); if (bad) ok = false;
    });
    if (!ok) { status.className = 'form-status err'; status.textContent = 'Just need your name, business and a working email.'; return; }
    if (form._honey.value) return;

    const btn = form.querySelector('.btn-submit');
    btn.disabled = true; btn.querySelector('.label').textContent = 'Sending…';
    status.className = 'form-status'; status.textContent = '';
    const data = Object.fromEntries(new FormData(form));
    delete data._honey;
    data._subject = `New Fogline lead: ${data.business} (${data.interest})`;
    data._template = 'table';
    try {
      const res = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.success === 'false' || json.success === false) throw new Error(json.message || 'send failed');
      form.classList.add('sent');
      form.innerHTML = `<h3>Got it, ${escapeHtml(data.name.split(' ')[0])}.</h3><p>We'll be in touch within one business day. Keep an eye on ${escapeHtml(data.email)}.</p>`;
    } catch (err) {
      btn.disabled = false; btn.querySelector('.label').textContent = 'Send it to Fogline';
      status.className = 'form-status err';
      // FormSubmit's own reason (e.g. the inbox hasn't activated the form yet) is worth showing as-is
      if (/activat/i.test(err.message)) { status.textContent = err.message; return; }
      status.innerHTML = 'That didn’t go through. Please try again, or call or text <a href="tel:+18402056625">(840) 205-6625</a>.';
    }
  });
  function escapeHtml(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  /* ---------- Show the math: the receipt prints line by line, total counts up ---------- */
  document.querySelectorAll('.math').forEach((d) => {
    const wrap = d.querySelector('.receipt-wrap');
    const paper = wrap && wrap.firstElementChild;
    if (!paper) return;
    let job = 0;
    d.addEventListener('toggle', async () => {
      const mine = ++job;
      if (!d.open || reduced) { wrap.style.height = ''; return; }
      const lines = [...paper.querySelectorAll('.r-head, .r-meta, .r-sub, dl > div, .r-foot')];
      const totalDd = paper.querySelector('.total dd');
      const final = totalDd ? totalDd.textContent : '';
      const target = +final.replace(/[^0-9]/g, '');
      wrap.style.height = '0px';
      await new Promise((r) => setTimeout(r, 120));
      for (const line of lines) {
        if (mine !== job) return;
        const bottom = line.getBoundingClientRect().bottom - paper.getBoundingClientRect().top + 8;
        wrap.style.height = bottom + 'px';
        if (line.classList.contains('total') && totalDd && target) {
          const t0 = performance.now();
          await new Promise((done) => {
            const tick = () => {
              const k = Math.min(1, (performance.now() - t0) / 650);
              totalDd.textContent = '$' + Math.round(target * (1 - Math.pow(1 - k, 3))).toLocaleString('en-US');
              k < 1 && mine === job ? setTimeout(tick, 16) : done();
            };
            tick();
          });
          totalDd.textContent = final;
        } else {
          await new Promise((r) => setTimeout(r, line.matches('dl > div') ? 170 : 110));
        }
      }
      if (mine !== job) return;
      wrap.style.height = paper.offsetHeight + 'px';
      setTimeout(() => { if (mine === job) wrap.style.height = ''; }, 200);
    });
  });

  /* ---------- Pause motion: a switch for people who'd rather the page sat still ---------- */
  const motion = document.getElementById('motion');
  if (motion) {
    if (osReduced) motion.parentElement.remove();
    else {
      motion.textContent = paused ? 'Play motion' : 'Pause motion';
      motion.setAttribute('aria-pressed', String(paused));
      motion.addEventListener('click', () => {
        try { localStorage.setItem('fogline-motion', paused ? 'on' : 'off'); } catch (e) { /* private mode */ }
        location.reload();
      });
    }
  }
})();
