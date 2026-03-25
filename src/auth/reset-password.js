import '@carbon/styles/css/styles.min.css';
import { API } from '../lib/api.js';

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const token = params.get('token');

  // No token in URL → the user navigated here directly without a reset link
  if (!token) {
    document.getElementById('reset-invalid').hidden = false;
    return;
  }

  // Token present → show the new-password form
  const form = document.getElementById('reset-form');
  form.hidden = false;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errorEl = document.getElementById('reset-error');
    const successEl = document.getElementById('reset-success');
    errorEl.hidden = true;
    successEl.hidden = true;

    const password = document.getElementById('reset-password')?.value;
    const confirm = document.getElementById('reset-confirm')?.value;

    if (!password || password.length < 8) {
      errorEl.textContent = 'Password must be at least 8 characters.';
      errorEl.hidden = false;
      return;
    }
    if (password !== confirm) {
      errorEl.textContent = 'Passwords do not match.';
      errorEl.hidden = false;
      return;
    }

    const btn = document.getElementById('reset-btn');
    btn.disabled = true;
    btn.textContent = 'Resetting...';

    try {
      const res = await fetch(`${API}/api/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword: password }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(
          err.message || 'This reset link is invalid or has expired. Please request a new one.'
        );
      }

      // Success — hide the form entirely, show confirmation
      form.hidden = true;
      successEl.innerHTML =
        'Your password has been reset successfully. <a href="/auth/signin.html">Sign in with your new password</a>';
      successEl.hidden = false;
    } catch (err) {
      errorEl.textContent = err.message;
      errorEl.hidden = false;
      btn.disabled = false;
      btn.innerHTML = 'Reset password <span aria-hidden="true">&rarr;</span>';
    }
  });
});
