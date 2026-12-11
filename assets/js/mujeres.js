/* Mujeres en Acción: flor que se arma, manifiesto que se enciende, collage y formulario. */
(() => {
  // Formulario para unirse (solo demostración: no envía nada).
  const form = document.querySelector('[data-join-form]');
  if (form) {
    const ok = form.querySelector('.unete-ok');
    const fields = {
      nombre: v => v.trim().length >= 2 || 'Escribe tu nombre.',
      email: v => (window.JG?.emailOk(v)) || 'Escribe un correo válido, por ejemplo nombre@correo.com.',
      barrio: v => v !== '' || 'Elige tu barrio, o «Otro».',
    };
    const check = name => {
      const el = form.elements[name];
      const res = fields[name](el.value);
      const err = form.querySelector(`#${el.id}-err`);
      const bad = res !== true;
      el.setAttribute('aria-invalid', String(bad));
      if (bad) el.setAttribute('aria-describedby', err.id); else el.removeAttribute('aria-describedby');
      err.textContent = bad ? res : '';
      return !bad;
    };
    Object.keys(fields).forEach(n => form.elements[n].addEventListener('blur', () => {
      if (form.elements[n].hasAttribute('aria-invalid')) check(n);
    }));
    form.addEventListener('submit', e => {
      e.preventDefault();
      const results = Object.keys(fields).map(check);
      const first = Object.keys(fields).find((n, i) => !results[i]);
      if (first) { ok.textContent = ''; form.elements[first].focus(); return; }
      const nombre = form.elements.nombre.value.trim().split(' ')[0];
      ok.textContent = `¡Bienvenida, ${nombre}! Te escribiremos con la próxima convocatoria en ${form.elements.barrio.value}.`;
      form.reset();
      Object.keys(fields).forEach(n => form.elements[n].removeAttribute('aria-invalid'));
    });
  }

  document.addEventListener('jg:ready', () => {
    const { reduce, hasGsap } = window.JG || {};
    if (!hasGsap || reduce) return;

    // Momento de autor: cada pétalo llega desde su esquina y la estrella cae al centro.
    const dirs = [[0, -160], [160, 0], [0, 160], [-160, 0]];
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    gsap.utils.toArray('.petalo').forEach((p, i) => {
      tl.from(p, { x: dirs[i][0], y: dirs[i][1], rotation: i % 2 ? 90 : -90, svgOrigin: '200 200', scale: 0.2, autoAlpha: 0, duration: 1.5 }, 0.15 + i * 0.09);
    });
    tl.from('.centro', { scale: 0, svgOrigin: '200 200', duration: 1, ease: 'back.out(2)' }, 0.55)
      .from('.estrella-c', { scale: 0, rotation: -260, svgOrigin: '200 196', duration: 1.4, ease: 'back.out(1.6)' }, 0.7)
      .from('.orbita', { scale: 0.6, autoAlpha: 0, duration: 1.6 }, 0.5);
    const t = JG.splitLines('#mj-title', { duration: 1.3, stagger: 0.12 });
    if (t) tl.add(t, 0.1);
    tl.from('.mj-copy .lead, .mj-ctas', { y: 24, autoAlpha: 0, stagger: 0.1, duration: 1 }, 0.6);

    if (!window.ScrollTrigger) return;

    // Al bajar, la flor gira sobre su centro (el grupo, no los pétalos, para no pisar la entrada).
    gsap.to('.petalos', {
      rotation: 90, svgOrigin: '200 200', ease: 'none',
      scrollTrigger: { trigger: '.mj-hero', start: 'top top', end: 'bottom top', scrub: true },
    });

    // Manifiesto: las palabras se encienden con el scroll.
    const text = document.querySelector('[data-manifiesto]');
    if (text && window.SplitText) {
      const split = SplitText.create(text, { type: 'words' });
      const mm = gsap.matchMedia();
      mm.add('(min-width: 901px)', () => {
        gsap.fromTo(split.words, { opacity: 0.14 }, {
          opacity: 1, stagger: 0.1, ease: 'none',
          scrollTrigger: { trigger: '.manifiesto', start: 'top top', end: '+=120%', pin: true, scrub: 0.6 },
        });
      });
      mm.add('(max-width: 900px)', () => {
        gsap.fromTo(split.words, { opacity: 0.14 }, {
          opacity: 1, stagger: 0.1, ease: 'none',
          scrollTrigger: { trigger: text, start: 'top 80%', end: 'bottom 45%', scrub: 0.6 },
        });
      });
    }

    // Collage: cada foto se mueve a su propia velocidad.
    gsap.utils.toArray('[data-speed]').forEach(el => {
      const speed = Number(el.dataset.speed);
      gsap.fromTo(el, { y: (1 - speed) * -180 }, {
        y: (1 - speed) * 180, ease: 'none',
        scrollTrigger: { trigger: '.collage', start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
  });
})();
