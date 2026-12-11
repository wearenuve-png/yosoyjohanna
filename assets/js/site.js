/* Johanna Giusti — script compartido por todas las páginas.
   Requiere (opcional): vendor/gsap/gsap.min.js, ScrollTrigger, SplitText y vendor/lenis/lenis.min.js.
   Si las librerías no cargan, el sitio sigue funcionando sin animación. */
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const SPRITE = 'assets/icons/sprite.svg';
  const icon = (id, cls = 'icon') => `<svg class="${cls}" aria-hidden="true"><use href="${SPRITE}#${id}"/></svg>`;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const page = document.body.dataset.page || '';

  const PAGES = [
    { id: 'historia', href: 'historia.html', label: 'Mi historia' },
    { id: 'mujeres', href: 'mujeres.html', label: 'Mujeres Progresistas' },
    { id: 'podcast', href: 'podcast.html', label: 'Podcast' },
    { id: 'libro', href: 'libro.html', label: 'Libro' },
    { id: 'tienda', href: 'tienda.html', label: 'Tienda' },
  ];
  const SOCIAL = [
    { href: 'https://www.instagram.com/johanna.giusti/', icon: 'b-instagram', label: 'Instagram' },
    { href: 'https://www.threads.com/@johanna.giusti', icon: 'b-threads', label: 'Threads' },
  ];
  const cur = id => (id === page ? ' aria-current="page"' : '');

  /* ---------- Encabezado, menú y pie (una sola fuente para todas las páginas) ---------- */
  const header = $('[data-site-header]');
  if (header) {
    header.className = 'site-header';
    header.innerHTML = `
      <div class="wrap hdr">
        <a class="logo" href="index.html" aria-label="Johanna Giusti, inicio"><span class="firma">Johanna</span><span class="logo-last">Giusti</span></a>
        <nav class="nav" aria-label="Principal">${PAGES.map(p => `<a href="${p.href}"${cur(p.id)}>${p.label}</a>`).join('')}</nav>
        <div class="hdr-actions">
          <a class="cart-btn" href="tienda.html#carrito" aria-label="Carrito" data-cart>${icon('i-shopping-bag')}<span class="cart-count" data-cart-count>0</span></a>
          <a class="btn btn-sm hdr-cta" href="contacto.html"${cur('contacto')}>Escríbeme</a>
          <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" data-menu-open>${icon('i-menu')}<span class="sr-only">Abrir menú</span></button>
        </div>
      </div>`;
    const menu = document.createElement('div');
    menu.className = 'menu on-fucsia';
    menu.id = 'menu';
    menu.setAttribute('aria-hidden', 'true');
    menu.innerHTML = `
      <div class="wrap menu-top">
        <span class="logo"><span class="firma">Johanna</span><span class="logo-last">Giusti</span></span>
        <button class="menu-btn" type="button" data-menu-close>${icon('i-x')}<span class="sr-only">Cerrar menú</span></button>
      </div>
      <nav class="wrap menu-links" aria-label="Menú">
        <a href="index.html"><span>00</span>Inicio</a>
        ${PAGES.map((p, i) => `<a href="${p.href}"${cur(p.id)}><span>0${i + 1}</span>${p.label}</a>`).join('')}
        <a href="contacto.html"${cur('contacto')}><span>06</span>Contacto</a>
      </nav>
      <div class="wrap menu-foot">Pequeñas acciones, grandes cambios.</div>`;
    document.body.appendChild(menu);

    const openBtn = $('[data-menu-open]', header);
    const closeBtn = $('[data-menu-close]', menu);
    const setMenu = open => {
      menu.classList.toggle('is-open', open);
      menu.setAttribute('aria-hidden', String(!open));
      openBtn.setAttribute('aria-expanded', String(open));
      root.style.overflow = open ? 'hidden' : '';
      if (window.JG?.lenis) open ? JG.lenis.stop() : JG.lenis.start();
      (open ? closeBtn : openBtn).focus({ preventScroll: true });
    };
    openBtn.addEventListener('click', () => setMenu(true));
    closeBtn.addEventListener('click', () => setMenu(false));
    $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('is-open')) setMenu(false); });

    // Fondo sólido al bajar; se esconde al bajar rápido y vuelve al subir.
    let lastY = scrollY;
    const onScroll = () => {
      const y = scrollY;
      header.classList.toggle('is-solid', y > 40);
      header.classList.toggle('is-hidden', y > 400 && y > lastY + 4);
      if (y < lastY - 4) header.classList.remove('is-hidden');
      lastY = y;
    };
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
  }

  const footer = $('[data-site-footer]');
  if (footer) {
    footer.className = 'site-footer on-dark';
    footer.innerHTML = `
      <div class="wrap">
        <p class="ft-slogan">Pequeñas acciones,<br><em>grandes cambios.</em></p>
        <div class="ft-grid">
          <div class="ft-brand">
            <a class="logo" href="index.html"><span class="firma">Johanna</span><span class="logo-last">Giusti</span></a>
            <p>Presidenta de Mujeres Progresistas de San Juan. Amo servir.</p>
          </div>
          <div><h3>Explora</h3><ul>${PAGES.map(p => `<li><a href="${p.href}">${p.label}</a></li>`).join('')}<li><a href="contacto.html">Contacto</a></li></ul></div>
          <div><h3>Organizaciones</h3><ul>
            <li><a href="https://www.instagram.com/mujeresprogresistassj/" target="_blank" rel="noopener">Mujeres Progresistas de San Juan</a></li>
            <li><a href="https://www.instagram.com/mujeresconsazon/" target="_blank" rel="noopener">Fundación Mujeres con Sazón</a></li></ul></div>
          <div><h3>Redes</h3><ul>${SOCIAL.map(s => `<li><a href="${s.href}" target="_blank" rel="noopener">${icon(s.icon)}${s.label}</a></li>`).join('')}</ul></div>
        </div>
        <div class="ft-base">
          <p>© 2026 Johanna Giusti · Maqueta de diseño: textos, precios y fechas futuras son de muestra.</p>
          <p>Íconos: Simple Icons (CC0) y Lucide (ISC).</p>
        </div>
      </div>`;
  }

  /* ---------- Carrito (demo, guardado en el navegador) ---------- */
  const cart = {
    get count() { return Number(localStorage.getItem('jg-cart') || 0); },
    set count(n) { localStorage.setItem('jg-cart', String(n)); },
    render(bump) {
      const btn = $('[data-cart]'); if (!btn) return;
      const n = this.count;
      $('[data-cart-count]', btn).textContent = n;
      btn.classList.toggle('has-items', n > 0);
      btn.setAttribute('aria-label', `Carrito: ${n} ${n === 1 ? 'artículo' : 'artículos'}`);
      if (bump) { btn.classList.remove('bump'); void btn.offsetWidth; btn.classList.add('bump'); }
    },
    add(n = 1) { this.count = this.count + n; this.render(true); },
    clear() { this.count = 0; this.render(); },
  };
  cart.render();

  /* ---------- Formularios de correo de una línea ---------- */
  const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim());
  $$('form[data-email-form]').forEach(form => {
    const input = $('input[type="email"]', form);
    const msg = $('.form-msg', form);
    form.addEventListener('submit', e => {
      e.preventDefault();
      form.classList.remove('is-error', 'is-done');
      if (!emailOk(input.value)) {
        form.classList.add('is-error');
        msg.textContent = 'Escribe un correo válido, por ejemplo nombre@correo.com.';
        input.focus();
        return;
      }
      form.classList.add('is-done');
      msg.textContent = form.dataset.ok || '¡Listo! Te escribiremos pronto.';
      input.value = '';
    });
  });

  /* ---------- Movimiento: Lenis + GSAP (si están disponibles) ---------- */
  const hasGsap = !!window.gsap;
  const JG = (window.JG = { cart, icon, emailOk, reduce, hasGsap, lenis: null });

  if (hasGsap) {
    if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
    if (window.SplitText) gsap.registerPlugin(SplitText);
  }

  if (!reduce && window.Lenis && hasGsap && window.ScrollTrigger) {
    const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1, autoRaf: false, anchors: { offset: -90 } });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    JG.lenis = lenis;
  }

  // Revelado suave para elementos marcados con data-reveal.
  const reveals = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -12% 0px' });
    reveals.forEach(el => io.observe(el));
  } else reveals.forEach(el => el.classList.add('is-in'));

  // Titulares que suben línea por línea (data-split).
  JG.splitLines = (el, opts = {}) => {
    if (!hasGsap || !window.SplitText || reduce) return null;
    const split = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'split-line-inner' });
    return gsap.from(split.lines, {
      yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.08, ...opts,
    });
  };
  const runSplits = () => $$('[data-split]').forEach(el => {
    JG.splitLines(el, window.ScrollTrigger ? { scrollTrigger: { trigger: el, start: 'top 85%' } } : {});
  });

  // Marquesinas que aceleran con la velocidad del scroll.
  const runMarquees = () => $$('[data-marquee]').forEach(m => {
    const track = $('.marquee-track', m);
    if (!track) return;
    track.innerHTML += track.innerHTML; // duplica para el bucle
    if (!hasGsap || reduce) return;
    const dir = m.dataset.marquee === 'rtl' ? 1 : -1;
    const tween = gsap.to(track, { xPercent: 50 * dir, ease: 'none', duration: Number(m.dataset.speed || 30), repeat: -1 });
    if (dir === 1) gsap.set(track, { xPercent: -50 });
    if (window.ScrollTrigger) {
      ScrollTrigger.create({
        trigger: m, start: 'top bottom', end: 'bottom top',
        onUpdate: self => {
          const v = Math.min(4, 1 + Math.abs(self.getVelocity()) / 600);
          gsap.to(tween, { timeScale: v, duration: 0.2, overwrite: true });
          gsap.to(tween, { timeScale: 1, duration: 1, delay: 0.2 });
        },
      });
    }
  });

  const start = () => {
    root.classList.add('is-ready');
    runSplits();
    runMarquees();
    document.dispatchEvent(new CustomEvent('jg:ready'));
  };
  const fontsReady = document.fonts?.ready || Promise.resolve();
  Promise.race([fontsReady, new Promise(r => setTimeout(r, 1200))]).then(start);
})();
