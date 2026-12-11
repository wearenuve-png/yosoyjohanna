/* Libro: el libro en 3D se endereza, se abre y pasa páginas con el scroll. */
document.addEventListener('jg:ready', () => {
  const { reduce, hasGsap } = window.JG || {};
  const caps = [...document.querySelectorAll('.lb-caps li')];
  const setCap = i => caps.forEach((c, k) => c.classList.toggle('is-on', k === i));
  setCap(0);
  if (!hasGsap || reduce || !window.ScrollTrigger) return;

  const book = document.querySelector('[data-book]');
  const leaves = ['cover', '0', '1', '2'].map(k => document.querySelector(`[data-leaf="${k}"]`));
  gsap.set(book, { rotationY: -26, rotationX: 10, rotationZ: -2 });

  // Entrada.
  const t = JG.splitLines('#lb-title', { duration: 1.3, stagger: 0.12, delay: 0.1 });
  gsap.from('.lb-stage', { y: 90, autoAlpha: 0, duration: 1.7, delay: 0.2, ease: 'expo.out' });
  gsap.from('.lb-copy .lead, .lb-caps, .lb-nota', { y: 22, autoAlpha: 0, stagger: 0.08, duration: 1, delay: 0.5, ease: 'expo.out' });

  // Momento de autor: el scroll abre el libro capítulo a capítulo.
  let current = 0;
  const tl = gsap.timeline({
    defaults: { ease: 'power2.inOut' },
    scrollTrigger: {
      trigger: '.lb-sec', start: 'top top', end: '+=340%', pin: true, scrub: 1,
      onUpdate: self => {
        const time = self.progress * tl.duration();
        const cap = time < 2.75 ? 0 : time < 3.95 ? 1 : time < 5.15 ? 2 : 3;
        if (cap !== current) { current = cap; setCap(cap); }
      },
    },
  });
  tl.to(book, { rotationY: 0, rotationX: 4, rotationZ: 0, xPercent: 50, duration: 1.1 }, 0)
    .to('.lb-shadow', { scaleX: 1.9, xPercent: 26, duration: 1.1 }, 0)
    .to(leaves[0], { rotationY: -178, duration: 1.2 }, 0.7)
    .to(leaves[1], { rotationY: -176, duration: 1 }, 2.2)
    .to(leaves[2], { rotationY: -174, duration: 1 }, 3.4)
    .to(leaves[3], { rotationY: -172, duration: 1 }, 4.6)
    .to({}, { duration: 0.7 });
});
