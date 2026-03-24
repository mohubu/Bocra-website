export function formatDate(ts) {
  if (!ts) return '\u2014';
  const d = new Date(typeof ts === 'number' ? ts * 1000 : ts);
  if (isNaN(d.getTime())) return String(ts);
  return d.toLocaleDateString(undefined, { dateStyle: 'medium' });
}

export function formatDateTime(ts) {
  if (!ts) return '\u2014';
  const d = new Date(typeof ts === 'number' ? ts * 1000 : ts);
  if (isNaN(d.getTime())) return String(ts);
  return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

export function injectYear() {
  document.querySelectorAll('[data-bocra-year]').forEach(el => {
    el.textContent = String(new Date().getFullYear());
  });
}
