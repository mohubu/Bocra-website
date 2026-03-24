import '@carbon/styles/css/styles.min.css';

const SESSION_KEY = 'bocra_dashboard_session';

function nextPathFromQuery() {
  const params = new URLSearchParams(window.location.search);
  const next = params.get('next');
  if (!next || next.includes('://') || next.startsWith('//')) {
    return './dashboard.html';
  }
  if (next.endsWith('.html')) {
    return next.startsWith('./') ? next : `./${next.replace(/^\//, '')}`;
  }
  return './dashboard.html';
}

document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('.bocra-signin__form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const emailInput = document.getElementById('signin-email');
    const typedEmail = (emailInput?.value || '').trim();
    const email = typedEmail || 'demo.user@bocra.org.bw';

    const displayName = email
      .split('@')[0]
      ?.replace(/[._-]+/g, ' ')
      .split(' ')
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(' ');

    const payload = {
      email,
      displayName: displayName || 'User',
      accountType: 'Individual',
      signedInAt: new Date().toISOString(),
    };

    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(payload));
    } catch {
      // still navigate; dashboard will redirect if session missing
    }

    window.location.href = nextPathFromQuery();
  });
});
