import '@carbon/styles/css/styles.min.css';
import { API } from '../lib/api.js';

const SESSION_KEY = 'bocra_dashboard_session';

function showError(msg) {
  const el = document.getElementById('signup-error');
  el.textContent = msg;
  el.hidden = false;
}

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('signup-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errorEl = document.getElementById('signup-error');
    errorEl.hidden = true;

    const name = document.getElementById('signup-name')?.value.trim();
    const email = document.getElementById('signup-email')?.value.trim();
    const phone = document.getElementById('signup-phone')?.value.trim();
    const password = document.getElementById('signup-password')?.value;
    const confirm = document.getElementById('signup-confirm')?.value;

    if (!name) return showError('Please enter your full name.');
    if (!email) return showError('Please enter your email address.');
    if (!password || password.length < 8) return showError('Password must be at least 8 characters.');
    if (password !== confirm) return showError('Passwords do not match.');

    const btn = document.getElementById('signup-btn');
    btn.disabled = true;
    btn.textContent = 'Creating account...';

    try {
      const res = await fetch(`${API}/api/auth/sign-up/email`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, phone: phone || undefined }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Registration failed. The email may already be in use.');
      }

      const data = await res.json();
      const user = data.user || {};

      // Auto-sign-in: store session
      const payload = {
        email: user.email || email,
        displayName: user.name || name,
        accountType: 'Individual',
        signedInAt: new Date().toISOString(),
        userId: user.id,
        role: user.role || 'citizen',
      };

      try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(payload)); } catch {}

      window.location.href = '/portal/dashboard.html';
    } catch (err) {
      showError(err.message);
      btn.disabled = false;
      btn.innerHTML = 'Create account <span aria-hidden="true">&rarr;</span>';
    }
  });
});
