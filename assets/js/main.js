(function () {
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  // Mobile nav
  const nav = $('.nav');
  const toggle = $('.nav-toggle');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!expanded));
      nav.classList.toggle('open');
    });
    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!nav.contains(e.target) && !toggle.contains(e.target)) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Smooth scroll for same-page anchors
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length > 1) {
        const el = $(id);
        if (el) {
          e.preventDefault();
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });

  // Reveal on scroll
  const revealer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('show');
        revealer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  $$('.reveal').forEach((el) => revealer.observe(el));

  // Footer year
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Toast helper
  const toast = (msg) => {
    const t = $('#toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2600);
  };

  // Contact form demo handler
  const contactForm = $('#contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      toast('Thanks! We will get back to you shortly.');
      contactForm.reset();
    });
  }

  // Order page logic
  const orderForm = $('#orderForm');
  if (orderForm) {
    const radios = $$('input[name="item"]', orderForm);
    const qty = $('#qty', orderForm);
    const subtotalEl = $('#subtotal');
    const deliveryEl = $('#delivery');
    const totalEl = $('#total');

    const PRICES = { classic: 10000, cheese: 14000, premium: 17000 };

    const preselectFromQuery = () => {
      const params = new URLSearchParams(window.location.search);
      const item = params.get('item');
      if (item && PRICES[item]) {
        const radio = radios.find(r => r.value === item);
        if (radio) radio.checked = true;
      }
    };

    const format = (n) => n.toLocaleString('ru-RU');

    const recalc = () => {
      const selected = radios.find(r => r.checked);
      const price = Number(selected?.dataset.price || PRICES.classic);
      const q = Math.max(1, Number(qty.value || 1));
      const subtotal = price * q;
      const delivery = subtotal >= 50000 ? 0 : 5000;
      subtotalEl.textContent = format(subtotal);
      deliveryEl.textContent = format(delivery);
      totalEl.textContent = format(subtotal + delivery);
    };

    radios.forEach(r => r.addEventListener('change', recalc));
    qty.addEventListener('input', recalc);

    preselectFromQuery();
    recalc();

    orderForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(orderForm);
      const selected = formData.get('item');
      const order = {
        item: selected,
        price: PRICES[selected] || PRICES.classic,
        qty: Number(formData.get('qty') || 1),
        fullName: formData.get('fullName'),
        phone: formData.get('phone'),
        address: formData.get('address'),
        time: formData.get('time'),
        notes: formData.get('notes'),
        payment: formData.get('payment'),
        total: totalEl.textContent,
        createdAt: new Date().toISOString(),
      };
      try {
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        orders.push(order);
        localStorage.setItem('orders', JSON.stringify(orders));
      } catch (_) {}
      toast('Order placed! We will call to confirm.');
      orderForm.reset();
      preselectFromQuery();
      recalc();
    });
  }
})();