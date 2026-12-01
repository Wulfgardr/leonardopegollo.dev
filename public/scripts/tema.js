const pagina = document.documentElement;
const preferenza = window.matchMedia('(prefers-color-scheme: dark)');
const chiave = 'leonardopegollo-tema';

try {
  const tema = localStorage.getItem(chiave);
  if (tema === 'light' || tema === 'dark') pagina.dataset.tema = tema;
} catch {}

document.addEventListener('DOMContentLoaded', () => {
  const controllo = document.querySelector('[data-cambia-tema]');
  if (!controllo) return;

  const temaAttivo = () => pagina.dataset.tema ?? (preferenza.matches ? 'dark' : 'light');
  const aggiorna = () => {
    controllo.setAttribute('aria-pressed', String(temaAttivo() === 'dark'));
  };

  aggiorna();
  controllo.hidden = false;
  preferenza.addEventListener('change', aggiorna);
  controllo.addEventListener('click', () => {
    const tema = temaAttivo() === 'dark' ? 'light' : 'dark';
    pagina.dataset.tema = tema;
    aggiorna();
    try {
      localStorage.setItem(chiave, tema);
    } catch {}
  });
});
