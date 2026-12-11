/* Contacto: la carta se escribe sola, se valida como frase y se despide al enviar (muestra). */
(() => {
  const form = document.querySelector('[data-carta]');
  if (!form) return;
  const frase = form.querySelector('[data-frase]');
  const errores = form.querySelector('[data-errores]');
  const gracias = document.querySelector('[data-gracias]');
  const els = form.elements;

  // Motivo desde la URL (por ejemplo, contacto.html?motivo=podcast).
  const motivo = new URLSearchParams(location.search).get('motivo');
  if (motivo && [...els.motivo.options].some(o => o.value === motivo)) els.motivo.value = motivo;

  // Contador del mensaje.
  const count = form.querySelector('[data-count]');
  els.mensaje.addEventListener('input', () => { count.textContent = els.mensaje.value.length; });

  // Envuelve cada palabra suelta de la frase para poder animarla (los huecos quedan enteros).
  const pieces = [];
  [...frase.childNodes].forEach(node => {
    if (node.nodeType === 3) {
      const parts = node.textContent.split(/(\s+)/);
      const frag = document.createDocumentFragment();
      parts.forEach(p => {
        if (!p) return;
        if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
        const w = document.createElement('span');
        w.className = 'w'; w.style.display = 'inline-block'; w.textContent = p;
        frag.appendChild(w); pieces.push(w);
      });
      node.replaceWith(frag);
    } else if (node.nodeType === 1) pieces.push(node);
  });

  const rules = [
    ['nombre', v => v.trim().length >= 2, 'tu nombre'],
    ['barrio', v => v !== '', 'dónde vives'],
    ['motivo', v => v !== '', 'el motivo'],
    ['email', v => window.JG?.emailOk(v), 'un correo válido'],
  ];
  const validate = () => {
    const missing = [];
    rules.forEach(([name, ok, label]) => {
      const bad = !ok(els[name].value);
      els[name].setAttribute('aria-invalid', String(bad));
      if (bad) missing.push([name, label]);
    });
    if (!els.consent.checked) missing.push(['consent', 'tu permiso para responderte']);
    return missing;
  };
  rules.forEach(([name]) => els[name].addEventListener('change', () => {
    if (els[name].hasAttribute('aria-invalid')) validate();
  }));

  const listar = arr => arr.length === 1 ? arr[0] : `${arr.slice(0, -1).join(', ')} y ${arr[arr.length - 1]}`;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const missing = validate();
    if (missing.length) {
      errores.textContent = `Te falta ${listar(missing.map(m => m[1]))}.`;
      els[missing[0][0]].focus();
      return;
    }
    errores.textContent = '';
    document.querySelector('[data-gracias-nombre]').textContent = els.nombre.value.trim().split(' ')[0];
    const show = () => {
      form.hidden = true;
      gracias.hidden = false;
      gracias.focus();
      if (window.gsap && !window.JG?.reduce) {
        gsap.from(gracias.children, { y: 40, autoAlpha: 0, stagger: 0.08, duration: 1, ease: 'expo.out' });
        gsap.from('.gracias-flor', { rotation: -180, scale: 0, duration: 1.4, ease: 'back.out(1.6)' });
      }
    };
    if (window.gsap && !window.JG?.reduce) {
      gsap.to([...pieces, form.querySelector('.carta-extra')], {
        y: -60, autoAlpha: 0, rotation: () => gsap.utils.random(-8, 8), stagger: 0.025, duration: 0.6, ease: 'power2.in', onComplete: show,
      });
    } else show();
  });

  document.querySelector('[data-otra]')?.addEventListener('click', () => {
    form.reset();
    count.textContent = '0';
    rules.forEach(([n]) => els[n].removeAttribute('aria-invalid'));
    if (window.gsap) gsap.set([...pieces, form.querySelector('.carta-extra')], { clearProps: 'all' });
    pieces.forEach(p => { if (p.classList.contains('w')) p.style.display = 'inline-block'; });
    gracias.hidden = true;
    form.hidden = false;
    els.nombre.focus();
  });

  // Momento de autor: la frase se escribe palabra por palabra.
  document.addEventListener('jg:ready', () => {
    if (!window.JG?.hasGsap || JG.reduce) return;
    const t = JG.splitLines('#ct-title', { duration: 1.2 });
    gsap.from(pieces, { yPercent: 60, autoAlpha: 0, duration: 0.8, stagger: 0.035, delay: 0.35, ease: 'expo.out' });
    gsap.from('.carta-extra', { y: 30, autoAlpha: 0, duration: 1, delay: 1.2, ease: 'expo.out' });
    gsap.from('.carta-star', { rotation: -120, scale: 0.4, autoAlpha: 0, duration: 2, ease: 'expo.out' });
  });
})();
