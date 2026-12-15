// Himal Smart Home — small progressive enhancements. The site works without JS.
(() => {
  // Header border once the page scrolls
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // Mobile menu
  const btn = document.querySelector('.menu-btn');
  const nav = document.getElementById('site-nav');
  if (btn && nav) {
    const setOpen = (open) => {
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      nav.classList.toggle('is-open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    };
    btn.addEventListener('click', () => setOpen(btn.getAttribute('aria-expanded') !== 'true'));
    nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { setOpen(false); btn.focus(); }
    });
    window.matchMedia('(min-width: 1021px)').addEventListener('change', (m) => { if (m.matches) setOpen(false); });
  }

  // Interactive app preview on the home page
  const panel = document.querySelector('[data-panel]');
  if (panel) {
    const tiles = [...panel.querySelectorAll('.tile')];
    const status = panel.querySelector('[data-status]');
    const modeBtns = [...panel.querySelectorAll('.mode button')];
    const sub = panel.querySelector('[data-sub]');
    let mode = 'local';
    const render = (msg) => {
      tiles.forEach((t) => {
        const on = t.getAttribute('aria-pressed') === 'true';
        t.querySelector('.t-state').textContent = on ? 'On' : 'Off';
      });
      if (msg && status) status.textContent = msg;
    };
    const via = () => (mode === 'local' ? 'over home Wi-Fi' : 'online via MQTT');
    tiles.forEach((t) => t.addEventListener('click', () => {
      const on = t.getAttribute('aria-pressed') !== 'true';
      t.setAttribute('aria-pressed', String(on));
      render(`${t.dataset.name} switched ${on ? 'on' : 'off'} ${via()}`);
    }));
    panel.querySelectorAll('[data-all]').forEach((b) => b.addEventListener('click', () => {
      const on = b.dataset.all === 'on';
      tiles.forEach((t) => t.setAttribute('aria-pressed', String(on)));
      render(`All outputs ${on ? 'on' : 'off'} ${via()}`);
    }));
    modeBtns.forEach((b) => b.addEventListener('click', () => {
      mode = b.dataset.mode;
      modeBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      if (sub) sub.textContent = mode === 'local' ? 'Local connection · 192.168.1.11' : 'Online · MQTT broker';
      render(mode === 'local' ? 'Local mode: works on your Wi-Fi, even without internet' : 'Online mode: control from anywhere with internet');
    }));
    render();
  }
  // Order / contact form: composes a WhatsApp or email message, stores nothing
  const form = document.querySelector('[data-order-form]');
  if (form) {
    const qty = form.querySelector('#f-qty');
    form.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => {
      qty.value = Math.min(50, Math.max(1, (parseInt(qty.value, 10) || 1) + Number(b.dataset.step)));
    }));
    const status = form.querySelector('[data-form-status]');
    let via = 'wa';
    form.querySelectorAll('[data-via]').forEach((b) => b.addEventListener('click', () => { via = b.dataset.via; }));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let firstBad = null;
      ['name', 'city'].forEach((n) => {
        const input = form.elements[n];
        const bad = !input.value.trim();
        input.closest('.field').classList.toggle('invalid', bad);
        input.setAttribute('aria-invalid', String(bad));
        input.setAttribute('aria-describedby', `e-${n}`);
        if (bad && !firstBad) firstBad = input;
      });
      if (firstBad) { firstBad.focus(); status.textContent = 'Please fill in the highlighted fields.'; return; }
      const d = new FormData(form);
      const loads = d.getAll('loads');
      const lines = [
        `Namaste Himal Smart Home. I want to ${d.get('purpose')}.`,
        '',
        `Name: ${d.get('name').trim()}`,
        `City/District: ${d.get('city').trim()}`,
        `Quantity: ${d.get('qty') || 1}`,
        `What I want to control: ${loads.length ? loads.join(', ') : 'not sure yet'}`,
        `Installation: ${d.get('install')}`,
      ];
      const msg = (d.get('message') || '').trim();
      if (msg) lines.push('', msg);
      const text = lines.join('\n');
      if (via === 'mail') {
        window.location.href = `mailto:himalhb2058@gmail.com?subject=${encodeURIComponent('Himal Smart Home enquiry from ' + d.get('name').trim())}&body=${encodeURIComponent(text)}`;
        status.textContent = 'Opening your email app with the message ready to send.';
      } else {
        window.open(`https://wa.me/9779807391472?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
        status.textContent = 'Opening WhatsApp with your message ready. Press send there to reach us.';
      }
    });
    form.querySelectorAll('#f-name, #f-city').forEach((i) => i.addEventListener('input', () => {
      if (i.value.trim()) { i.closest('.field').classList.remove('invalid'); i.setAttribute('aria-invalid', 'false'); }
    }));
  }
})();
