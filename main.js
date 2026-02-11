(() => {
  const osReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const paused = document.documentElement.dataset.motion === 'off';
  const reduced = osReduced || paused;
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---------- Nav state ---------- */
  const nav = document.getElementById('nav');
  const onNav = () => nav.classList.toggle('scrolled', scrollY > 40);
  addEventListener('scroll', onNav, { passive: true }); onNav();
  // on phones some scenes scroll like an ordinary page: there, the bar gets a backing so words don't run through its buttons (styles.css)
  const WORDY = '.hero-inner, .hero-foot, .cur-after, .tm, .logbook, .opening, .goodnight, .footer';
  const backing = () => {
    if (innerWidth > 760 && innerWidth / innerHeight >= 1.2) return;
    nav.classList.toggle('over-words', [...document.querySelectorAll(WORDY)].some((el) => { const r = el.getBoundingClientRect(); return r.top < 56 && r.bottom > 20; }));
  };
  addEventListener('scroll', backing, { passive: true }); addEventListener('resize', backing); backing();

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

  /* ---------- Live preview modal ---------- */
  const modal = document.getElementById('modal');
  const frameEl = document.getElementById('modalFrame');
  // a live page in a window over this one (phones get a new tab, opened straight from the tap)
  window.FogPreview = (name, url) => {
    if (innerWidth < 760 || !modal.showModal) { open(url, '_blank', 'noopener'); return; }
    document.getElementById('modalTitle').textContent = name + ' — live';
    document.getElementById('modalOpen').href = url;
    frameEl.src = url;
    modal.showModal();
  };
  const closeModal = () => { modal.close(); };
  document.getElementById('modalClose').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  modal.addEventListener('close', () => { frameEl.src = 'about:blank'; });

  /* ---------- Contact form ---------- */
  const form = document.getElementById('form');
  const status = document.getElementById('formStatus');
  const presets = { free: 'Free first screen', landing: 'Landing — $3,370', flagship: 'Flagship — $8,140', signature: 'Signature — $15,400', budget: 'Different budget' };
  document.querySelectorAll('[data-preset]').forEach((a) => a.addEventListener('click', () => {
    const val = presets[a.dataset.preset];
    const input = form.querySelector(`input[name=interest][value="${val}"]`);
    if (input) input.checked = true;
    if (a.dataset.preset === 'free') setTimeout(() => form.website.focus({ preventScroll: true }), 700);
  }));

  // Submissions are delivered to the studio inbox by Web3Forms. The access key is public by design:
  // it can only send messages to the studio, never read them.
  const ENDPOINT = 'https://api.web3forms.com/submit';
  const ACCESS_KEY = '44e9a548-57bf-4b81-b920-7ba72a8b67fa';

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
    data.access_key = ACCESS_KEY;
    data.subject = `New Fogline lead: ${data.business} (${data.interest})`;
    data.from_name = 'Fogline website';
    try {
      const res = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.success === 'false' || json.success === false) throw new Error(json.message || 'send failed');
      form.classList.add('sent');
      form.dispatchEvent(new CustomEvent('sent', { detail: data })); // the box office stamps the ticket
      form.innerHTML = `<h3>Got it, ${escapeHtml(data.name.split(' ')[0])}.</h3><p>We'll be in touch within one business day. Keep an eye on ${escapeHtml(data.email)}.</p>`;
    } catch (err) {
      btn.disabled = false; btn.querySelector('.label').textContent = 'Send it to Fogline';
      status.className = 'form-status err';
      status.innerHTML = 'That didn’t go through. Please try again, or call or text <a href="tel:+18402056625">(840) 205-6625</a>.';
    }
  });
  function escapeHtml(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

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

// the logo always goes back to the very start, however far down you are
document.querySelectorAll('.brand[href="#top"]').forEach((a) => a.addEventListener('click', (e) => {
  e.preventDefault();
  scrollTo({ top: 0, behavior: 'instant' });
  history.replaceState(null, '', location.pathname + location.search);
}));
