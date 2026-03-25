import '@carbon/styles/css/styles.min.css';
import { API } from '../lib/api.js';

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('forgot-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errorEl = document.getElementById('forgot-error');
    const successEl = document.getElementById('forgot-success');
    errorEl.hidden = true;
    successEl.hidden = true;

    const email = document.getElementById('forgot-email')?.value.trim();
    if (!email) {
      errorEl.textContent = 'Please enter your email address.';
      errorEl.hidden = false;
      return;
    }

    const btn = document.getElementById('forgot-btn');
    btn.disabled = true;
    btn.textContent = 'Sending...';

    try {
      await fetch(`${API}/api/auth/forget-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          redirectTo: `${window.location.origin}/auth/reset-password.html`,
        }),
      });
    } catch {
      // Swallow — always show the same message to prevent email enumeration
    }

    // Always show success regardless of whether the email exists
    successEl.textContent =
      'If an account exists with that email, we have sent a password reset link. Please check your inbox (and spam folder).';
    successEl.hidden = false;
    btn.hidden = true;
  });
});
