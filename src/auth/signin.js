import '@carbon/styles/css/styles.min.css';

const API = 'http://localhost:3000';
const SESSION_KEY = 'bocra_dashboard_session';

function nextPathFromQuery() {
  const params = new URLSearchParams(window.location.search);
  const next = params.get('next');
  if (!next || next.includes('://') || next.startsWith('//')) return './dashboard.html';
  if (next.endsWith('.html')) return next.startsWith('./') ? next : `./${next.replace(/^\//, '')}`;
  return './dashboard.html';
}

function showError(msg) {
  let el = document.getElementById('signin-error');
  if (!el) {
    el = document.createElement('p');
    el.id = 'signin-error';
    el.style.cssText = 'color:#da1e28;font-size:.8125rem;margin:.75rem 0 0';
    const form = document.querySelector('.bocra-signin__form');
    if (form) form.parentNode.insertBefore(el, form.nextSibling);
  }
  el.textContent = msg;
}

document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('.bocra-signin__form');
  if (!form) return;

  // Add password field if not present
  const emailField = document.querySelector('.bocra-signin__field');
  if (emailField && !document.getElementById('signin-password')) {
    const pwField = document.createElement('div');
    pwField.className = 'bocra-signin__field';
    pwField.innerHTML = `
      <label for="signin-password">Password</label>
      <input id="signin-password" name="password" type="password" autocomplete="current-password" />
    `;
    emailField.after(pwField);
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const emailInput = document.getElementById('signin-email');
    const pwInput = document.getElementById('signin-password');
    const email = (emailInput?.value || '').trim();
    const password = (pwInput?.value || '').trim();

    if (!email) return showError('Please enter your email.');
    if (!password) return showError('Please enter your password.');

    const btn = form.querySelector('.bocra-signin__submit');
    if (btn) { btn.disabled = true; btn.textContent = 'Signing in...'; }

    try {
      const res = await fetch(`${API}/api/auth/sign-in/email`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Invalid email or password.');
      }

      const data = await res.json();
      const user = data.user || {};

      // Store session info for dashboard
      const payload = {
        email: user.email || email,
        displayName: user.name || email.split('@')[0],
        accountType: user.role === 'staff' || user.role === 'admin' ? 'Staff' : 'Individual',
        signedInAt: new Date().toISOString(),
        userId: user.id,
        role: user.role,
      };

      try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(payload)); } catch {}

      window.location.href = nextPathFromQuery();
    } catch (err) {
      showError(err.message);
      if (btn) { btn.disabled = false; btn.innerHTML = 'Continue <span aria-hidden="true">&rarr;</span>'; }
    }
  });
});
