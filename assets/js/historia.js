/* Su historia: la ventana que se abre y la línea de tiempo horizontal. */
document.addEventListener('jg:ready', () => {
  const { reduce, hasGsap } = window.JG || {};
  if (!hasGsap || reduce) return;

  const title = JG.splitLines('#ap-title', { duration: 1.3, stagger: 0.12, delay: 0.1 });
  gsap.from('.ap-copy .lead', { y: 26, autoAlpha: 0, duration: 1.1, delay: 0.55, ease: 'expo.out' });
  gsap.from('.ap-foto', { autoAlpha: 0, y: 60, duration: 1.6, delay: 0.25, ease: 'expo.out' });
  if (!window.ScrollTrigger) return;

  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    // Momento de autor: la foto en arco se abre hasta llenar la pantalla.
    const ap = gsap.timeline({
      scrollTrigger: { trigger: '.ap', start: 'top top', end: '+=140%', pin: true, scrub: 1 },
    });
    ap.to('.ap-foto', { clipPath: 'inset(0% 0% 0% 0% round 0px 0px 0px 0px)', ease: 'power2.inOut', duration: 1 }, 0)
      .to('.ap-copy', { autoAlpha: 0, x: -90, ease: 'power2.in', duration: 0.5 }, 0)
      .to('.ap-foto', { '--shade': 1, duration: 0.4 }, 0.55)
      .from('.ap-cap > *', { y: 40, autoAlpha: 0, stagger: 0.08, duration: 0.35 }, 0.65);

    // Línea de tiempo: el scroll vertical mueve los años de lado.
    const track = document.querySelector('.tl-track');
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    const horiz = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: '.tl', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true },
    });
    gsap.to('.tl-progress span', {
      scaleX: 1, ease: 'none',
      scrollTrigger: { trigger: '.tl', start: 'top top', end: () => '+=' + dist(), scrub: true, invalidateOnRefresh: true },
    });
    gsap.utils.toArray('.tl-item').forEach(item => {
      const year = item.querySelector('.tl-year');
      const card = item.querySelector('.tl-card');
      gsap.fromTo(year, { xPercent: 22 }, {
        xPercent: -22, ease: 'none',
        scrollTrigger: { trigger: item, containerAnimation: horiz, start: 'left right', end: 'right left', scrub: true },
      });
      gsap.from(card, {
        y: 80, rotation: 3, autoAlpha: 0, ease: 'expo.out', duration: 1,
        scrollTrigger: { trigger: item, containerAnimation: horiz, start: 'left 78%', toggleActions: 'play none none reverse' },
      });
    });
  });
});
