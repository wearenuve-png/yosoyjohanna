/* Podcast: onda de audio, disco que gira y reproductor de muestra (no hay audio real). */
(() => {
  const studio = document.querySelector('[data-player]');
  const onda = document.querySelector('[data-onda]');
  const playBtn = document.querySelector('[data-play]');
  const playLabel = document.querySelector('[data-play-label]');
  const timeEl = document.querySelector('[data-time]');
  const disco = document.querySelector('[data-disco]');
  const onAir = document.querySelector('[data-on-air]');
  const episodes = [...document.querySelectorAll('.ep')];
  if (!studio || !onda) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TOTAL = 90; // segundos del adelanto de muestra

  // Barras con una envolvente fija, para que parezca la forma de una voz.
  const count = Math.max(36, Math.min(120, Math.round(innerWidth / 13)));
  const env = Array.from({ length: count }, (_, i) => {
    const x = i / count;
    const phrase = Math.abs(Math.sin(x * Math.PI * 5.3)) * 0.6 + Math.abs(Math.sin(x * Math.PI * 13.7 + 1)) * 0.4;
    return 0.18 + 0.82 * phrase * (0.55 + 0.45 * Math.sin(x * Math.PI));
  });
  onda.innerHTML = '<i></i>'.repeat(count);
  const bars = [...onda.children];

  let playing = false, elapsed = 0, last = 0, spin = null;
  const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  const render = t => {
    const past = Math.floor((elapsed / TOTAL) * count);
    bars.forEach((b, i) => {
      const idle = env[i] * (0.16 + 0.05 * Math.sin(t * 1.6 + i * 0.35));
      const live = env[i] * (0.45 + 0.55 * Math.abs(Math.sin(t * 9 + i * 1.7) * Math.cos(t * 4.3 + i * 0.6)));
      b.style.transform = `scaleY(${(playing ? live : idle).toFixed(3)})`;
      b.classList.toggle('is-past', i < past);
    });
  };

  const tick = () => {
    const now = performance.now() / 1000;
    if (playing) {
      elapsed = Math.min(TOTAL, elapsed + (now - last));
      timeEl.textContent = fmt(elapsed);
      if (elapsed >= TOTAL) setPlaying(false, true);
    }
    last = now;
    if (!reduce) render(now);
  };

  const setPlaying = (on, ended = false) => {
    playing = on;
    if (ended) { elapsed = 0; timeEl.textContent = fmt(0); }
    studio.classList.toggle('is-playing', on);
    playBtn.setAttribute('aria-pressed', String(on));
    playLabel.textContent = on ? 'Pausar adelanto' : (elapsed > 0 ? 'Seguir escuchando' : 'Escucha el adelanto');
    onAir?.classList.toggle('is-on', on || onAir.dataset.lit === '1');
    if (spin) gsap.to(spin, { timeScale: on ? 1 : 0, duration: on ? 1.2 : 1.6, ease: 'power2.out', overwrite: true });
    if (!on) episodes.forEach(ep => ep.classList.remove('is-playing'));
    if (reduce) render(performance.now() / 1000);
  };

  playBtn.addEventListener('click', () => setPlaying(!playing));
  episodes.forEach(ep => ep.querySelector('.ep-play').addEventListener('click', () => {
    const was = ep.classList.contains('is-playing');
    episodes.forEach(e => e.classList.remove('is-playing'));
    if (was) { setPlaying(false); return; }
    ep.classList.add('is-playing');
    elapsed = 0;
    setPlaying(true);
  }));

  last = performance.now() / 1000;
  render(last);
  if (window.gsap) gsap.ticker.add(tick); else setInterval(tick, 50);

  document.addEventListener('jg:ready', () => {
    const hasGsap = window.JG?.hasGsap;
    if (!hasGsap) { onAir?.classList.add('is-on'); return; }
    spin = gsap.to(disco, { rotation: 360, duration: 1.9, ease: 'none', repeat: -1 });
    spin.timeScale(0);

    if (reduce) { onAir.dataset.lit = '1'; onAir.classList.add('is-on'); return; }

    // Momento de autor: el letrero parpadea y se enciende, el disco entra rodando.
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    const t = JG.splitLines('#pc-title', { duration: 1.3, stagger: 0.1 });
    if (t) tl.add(t, 0.1);
    tl.from('.disco-wrap', { x: 160, rotation: 50, autoAlpha: 0, duration: 1.8 }, 0.2)
      .from('.estudio-copy .lead, .estudio-ctas', { y: 24, autoAlpha: 0, stagger: 0.1, duration: 1 }, 0.6)
      .from(onda, { autoAlpha: 0, yPercent: 40, duration: 1.4 }, 0.5);
    const flick = [1, 0, 1, 0, 0, 1, 0, 1];
    flick.forEach((v, i) => tl.call(() => onAir.classList.toggle('is-on', !!v), null, 0.9 + i * 0.09));
    tl.call(() => { onAir.dataset.lit = '1'; onAir.classList.add('is-on'); }, null, 0.9 + flick.length * 0.09);
  });
})();
