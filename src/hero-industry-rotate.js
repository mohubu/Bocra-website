/**
 * Rotates the hero "{industry} oversight" phrase on the home page with sector colours.
 */

const SECTORS = [
  { label: 'Communications', color: 'var(--cds-link-primary, #0f62fe)' },
  { label: 'Internet', color: '#ffd204' },
  { label: 'Postal', color: '#c60751' },
  { label: 'Broadcasting', color: '#008265' },
  { label: 'Telecommunications', color: '#0073ae' },
];

function randomDelayMs() {
  return 3000 + Math.random() * 2000;
}

function applySector(el, index) {
  const { label, color } = SECTORS[index];
  el.textContent = `${label} oversight`;
  el.style.color = color;
}

function scheduleStep(el, index) {
  window.setTimeout(() => {
    const next = (index + 1) % SECTORS.length;
    applySector(el, next);
    scheduleStep(el, next);
  }, randomDelayMs());
}

function init() {
  const el = document.getElementById('bocraHeroRotating');
  if (!el) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    applySector(el, 0);
    return;
  }

  let start = SECTORS.findIndex((s) => el.textContent.trim().startsWith(s.label));
  if (start < 0) start = 0;
  applySector(el, start);
  scheduleStep(el, start);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
