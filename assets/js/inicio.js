/* Inicio: entrada de la portada, parallax y las cinco puertas. */
(() => {
  // Puertas: la que tiene el cursor o el foco se abre.
  const puertas = document.querySelector('[data-puertas]');
  if (puertas) {
    const items = [...puertas.querySelectorAll('.puerta')];
    const activate = el => items.forEach(p => p.classList.toggle('is-active', p === el));
    items.forEach(p => {
      p.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') activate(p); });
      p.addEventListener('focus', () => activate(p));
    });
  }

  document.addEventListener('jg:ready', () => {
    const { reduce, hasGsap } = window.JG || {};
    if (!hasGsap || reduce) return;

    // Momento de autor: la firma se escribe, el retrato sube y la estrella cae girando.
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.fromTo('.hero-firma', { clipPath: 'inset(-20% 100% -20% 0)' }, { clipPath: 'inset(-20% 0% -20% 0)', duration: 1.8, ease: 'power2.inOut' }, 0)
      .from('.hero-foto', { yPercent: 14, autoAlpha: 0, duration: 1.6 }, 0.25)
      .from('.hero-star:not(.hero-star--sm)', { scale: 0, rotation: -200, duration: 1.6, ease: 'back.out(1.5)' }, 0.7)
      .from('.hero-star--sm', { scale: 0, rotation: 120, duration: 1.2, ease: 'back.out(2)' }, 1)
      .from('.hero-ribbon', { yPercent: 160, rotation: 0, duration: 1.3 }, 0.9);
    const titleTween = JG.splitLines('.hero-title', { duration: 1.3, stagger: 0.12 });
    if (titleTween) tl.add(titleTween, 0.45);
    tl.from('.hero-copy .lead, .hero-ctas', { y: 26, autoAlpha: 0, stagger: 0.1, duration: 1.1 }, 0.95);

    if (window.ScrollTrigger) {
      const st = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
      // El parallax usa propiedades distintas a la entrada (y, xPercent, --spin) para no pisarse.
      gsap.to('.hero-foto', { y: () => innerHeight * 0.12, ease: 'none', scrollTrigger: st });
      gsap.to('.hero-firma', { xPercent: -14, ease: 'none', scrollTrigger: { ...st } });
      gsap.to('.hero-star:not(.hero-star--sm)', { '--spin': '160deg', y: () => innerHeight * 0.25, ease: 'none', scrollTrigger: { ...st } });
    }
  });
})();
