/* Tienda: acercamiento de fotos, vuelo al carrito y cajón del carrito (todo de muestra, sin pagos). */
(() => {
  const KEY = 'jg-cart-items';
  const money = n => `$${n.toFixed(n % 1 ? 2 : 0)}`;
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const save = items => localStorage.setItem(KEY, JSON.stringify(items));
  let items = load();

  const drawer = document.querySelector('[data-drawer]');
  const overlay = document.querySelector('[data-drawer-overlay]');
  const list = document.querySelector('[data-items]');
  const empty = document.querySelector('[data-empty]');
  const subtotal = document.querySelector('[data-subtotal]');
  const outside = ['main', '[data-site-header]', '[data-site-footer]'].map(s => document.querySelector(s));
  let lastFocus = null;

  const syncCount = bump => {
    if (!window.JG) return;
    JG.cart.count = items.reduce((n, it) => n + it.qty, 0);
    JG.cart.render(bump);
  };

  const render = () => {
    list.innerHTML = items.map((it, i) => `
      <li class="d-item">
        <span class="d-thumb"><img src="assets/fotos/productos/${it.id}-640.webp" width="72" height="72" alt=""></span>
        <div>
          <p class="d-name">${it.name}</p>
          ${it.talla ? `<p class="d-meta">Talla ${it.talla}</p>` : ''}
          <div class="d-qty" role="group" aria-label="Cantidad de ${it.name}">
            <button type="button" data-dec="${i}" aria-label="Quitar uno">−</button>
            <output aria-live="polite">${it.qty}</output>
            <button type="button" data-inc="${i}" aria-label="Añadir uno">+</button>
          </div>
        </div>
        <p class="d-price">${money(it.price * it.qty)}</p>
      </li>`).join('');
    empty.hidden = items.length > 0;
    subtotal.textContent = money(items.reduce((s, it) => s + it.price * it.qty, 0));
  };

  list.addEventListener('click', e => {
    const inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]');
    if (!inc && !dec) return;
    const i = Number((inc || dec).dataset[inc ? 'inc' : 'dec']);
    items[i].qty += inc ? 1 : -1;
    if (items[i].qty <= 0) items.splice(i, 1);
    save(items); render(); syncCount(false);
    const again = list.querySelector(`[data-${inc ? 'inc' : 'dec'}="${i}"]`) || drawer.querySelector('[data-drawer-close]');
    again.focus();
  });

  const openDrawer = () => {
    lastFocus = document.activeElement;
    render();
    overlay.hidden = false;
    requestAnimationFrame(() => overlay.classList.add('is-open'));
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    outside.forEach(el => el && (el.inert = true));
    window.JG?.lenis?.stop();
    setTimeout(() => drawer.querySelector('[data-drawer-close]').focus(), 50);
  };
  const closeDrawer = () => {
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    overlay.classList.remove('is-open');
    setTimeout(() => { overlay.hidden = true; }, 400);
    outside.forEach(el => el && (el.inert = false));
    window.JG?.lenis?.start();
    lastFocus?.focus?.();
  };
  drawer.querySelector('[data-drawer-close]').addEventListener('click', closeDrawer);
  overlay.addEventListener('click', closeDrawer);
  addEventListener('keydown', e => { if (e.key === 'Escape' && drawer.classList.contains('is-open')) closeDrawer(); });

  // El botón del carrito del encabezado abre el cajón en esta página.
  document.addEventListener('click', e => {
    if (e.target.closest('[data-cart]')) { e.preventDefault(); openDrawer(); }
  });

  // Vuelo del producto hasta el carrito.
  const fly = (source, done) => {
    const target = document.querySelector('[data-cart]');
    const header = document.querySelector('.site-header');
    header?.classList.remove('is-hidden');
    if (!window.gsap || window.JG?.reduce || !target) { done(); return; }
    const a = source.getBoundingClientRect();
    const b = target.getBoundingClientRect();
    const flyer = document.createElement('div');
    flyer.className = 'flyer';
    flyer.innerHTML = source.outerHTML;
    Object.assign(flyer.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
    document.body.appendChild(flyer);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height / 2 - (a.top + a.height / 2);
    gsap.timeline({ onComplete: () => { flyer.remove(); done(); } })
      .to(flyer, { x: dx, duration: 0.9, ease: 'power1.inOut' }, 0)
      .to(flyer, { y: dy, duration: 0.9, ease: 'back.in(1.7)' }, 0)
      .to(flyer, { scale: 0.1, rotation: 28, duration: 0.9, ease: 'power2.in' }, 0);
  };

  document.querySelectorAll('[data-prod]').forEach(card => {
    const btn = card.querySelector('[data-add]');
    const label = btn.innerHTML;
    btn.addEventListener('click', () => {
      const talla = card.querySelector('input[name="talla"]:checked')?.value || '';
      const id = card.dataset.id;
      const key = id + (talla ? `-${talla}` : '');
      const found = items.find(it => it.key === key);
      if (found) found.qty += 1;
      else items.push({ key, id, name: card.dataset.name, price: Number(card.dataset.price), qty: 1, talla });
      save(items);
      btn.classList.add('is-added');
      btn.innerHTML = 'Añadido <svg class="icon" aria-hidden="true"><use href="assets/icons/sprite.svg#i-check"/></svg>';
      setTimeout(() => { btn.classList.remove('is-added'); btn.innerHTML = label; }, 1600);
      fly(card.querySelector('.prod-img'), () => syncCount(true));
    });
  });

  // Acercamiento y brillo que siguen al cursor.
  document.querySelectorAll('[data-tilt]').forEach(box => {
    const img = box.querySelector('.prod-img');
    if (!img || !window.gsap || window.JG?.reduce) return;
    // La foto se acerca y se desplaza un poco hacia el cursor.
    const mx = gsap.quickTo(img, 'xPercent', { duration: 0.8, ease: 'power3.out' });
    const my = gsap.quickTo(img, 'yPercent', { duration: 0.8, ease: 'power3.out' });
    const sc = gsap.quickTo(img, 'scale', { duration: 0.8, ease: 'power3.out' });
    box.addEventListener('pointermove', e => {
      const r = box.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      mx((px - 0.5) * -5); my((py - 0.5) * -5); sc(1.1);
      box.style.setProperty('--mx', `${px * 100}%`);
      box.style.setProperty('--my', `${py * 100}%`);
    });
    box.addEventListener('pointerleave', () => { mx(0); my(0); sc(1); });
  });

  // Estado inicial.
  render();
  const start = () => {
    syncCount(false);
    if (location.hash === '#carrito') openDrawer();
    if (!window.JG?.hasGsap || JG.reduce) return;
    const t = JG.splitLines('#td-title', { duration: 1.3, delay: 0.1 });
    gsap.from('.td-hero .lead, .td-hero .btn', { y: 24, autoAlpha: 0, stagger: 0.1, duration: 1, delay: 0.45, ease: 'expo.out' });
    gsap.from('.td-pin', { scale: 0.4, rotation: -140, autoAlpha: 0, duration: 1.8, delay: 0.2, ease: 'expo.out' });
    if (window.ScrollTrigger) {
      gsap.to('[data-pin-hero]', { rotation: 220, ease: 'none', scrollTrigger: { trigger: '.td-hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.utils.toArray('[data-prod]').forEach((card, i) => {
        gsap.from(card, { y: 80, autoAlpha: 0, duration: 1.1, ease: 'expo.out', delay: (i % 3) * 0.08, scrollTrigger: { trigger: card, start: 'top 90%' } });
      });
    }
  };
  document.addEventListener('jg:ready', start);
})();
