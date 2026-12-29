const setupPrregFlow = (root) => {
  const steps = Array.from(root.querySelectorAll('[data-prreg-step]'));
  const panels = Array.from(root.querySelectorAll('[data-prreg-panel]'));
  const english = document.documentElement.lang === 'en';
  const labels = english
    ? { start: 'Start', pause: 'Pause', step: 'Step' }
    : { start: 'Avvia', pause: 'Pausa', step: 'Passaggio' };
  const status = root.querySelector('[data-prreg-status]');
  const play = root.querySelector('[data-prreg-play]');
  const previous = root.querySelector('[data-prreg-prev]');
  const next = root.querySelector('[data-prreg-next]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let active = 0;
  let timer;

  const stop = () => {
    if (timer !== undefined) window.clearInterval(timer);
    timer = undefined;
    if (play) {
      play.textContent = labels.start;
      play.setAttribute('aria-pressed', 'false');
    }
  };
  const select = (index, focus = false) => {
    active = (index + steps.length) % steps.length;
    steps.forEach((step, i) => {
      const selected = i === active;
      step.setAttribute('aria-pressed', String(selected));
      step.tabIndex = selected ? 0 : -1;
      if (focus && selected) step.focus();
    });
    panels.forEach((panel, i) => { panel.hidden = i !== active; });
    if (status) status.textContent = `${labels.step} ${active + 1} ${english ? 'of' : 'di'} ${steps.length}`;
  };

  steps.forEach((step, i) => {
    step.addEventListener('click', () => { stop(); select(i); });
    step.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') { event.preventDefault(); stop(); select(active + 1, true); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); stop(); select(active - 1, true); }
      if (event.key === 'Home') { event.preventDefault(); stop(); select(0, true); }
      if (event.key === 'End') { event.preventDefault(); stop(); select(steps.length - 1, true); }
    });
  });
  previous?.addEventListener('click', () => { stop(); select(active - 1); });
  next?.addEventListener('click', () => { stop(); select(active + 1); });
  play?.addEventListener('click', () => {
    if (timer !== undefined) return stop();
    if (reduceMotion.matches) return;
    play.textContent = labels.pause;
    play.setAttribute('aria-pressed', 'true');
    timer = window.setInterval(() => select(active + 1), 1800);
  });
  reduceMotion.addEventListener('change', stop);
  select(0);
  root.dataset.prregEnhanced = 'true';
};

document.querySelectorAll('[data-prreg-flow]').forEach(setupPrregFlow);
