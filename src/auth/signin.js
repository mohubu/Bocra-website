import '@carbon/styles/css/styles.min.css';
import { API } from '../lib/api.js';

const SESSION_KEY = 'bocra_dashboard_session';

console.log('[BOCRA signin] API base URL:', JSON.stringify(API));

function nextPathFromQuery() {
  const params = new URLSearchParams(window.location.search);
  const next = params.get('next');
  if (!next || next.includes('://') || next.startsWith('//')) return '/portal/dashboard.html';
  if (next.startsWith('/')) return next;
  return '/portal/dashboard.html';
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
  if (!form) { console.error('[BOCRA signin] Form not found!'); return; }

  console.log('[BOCRA signin] Form found, email field:', !!document.getElementById('signin-email'), 'password field:', !!document.getElementById('signin-password'));

  // Add password field if not present
  const emailField = document.querySelector('.bocra-signin__field');
  if (emailField && !document.getElementById('signin-password')) {
    console.log('[BOCRA signin] Adding password field dynamically');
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

    console.log('[BOCRA signin] Submit:', { email, passwordLength: password.length, apiUrl: `${API}/api/auth/sign-in/email` });

    if (!email) return showError('Please enter your email.');
    if (!password) return showError('Please enter your password.');

    const btn = form.querySelector('.bocra-signin__submit');
    if (btn) { btn.disabled = true; btn.textContent = 'Signing in...'; }

    try {
      const url = `${API}/api/auth/sign-in/email`;
      console.log('[BOCRA signin] Fetching:', url);

      const res = await fetch(url, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      console.log('[BOCRA signin] Response status:', res.status, res.statusText);

      if (!res.ok) {
        const text = await res.text();
        console.error('[BOCRA signin] Error response body:', text);
        let errMsg = 'Invalid email or password.';
        try { errMsg = JSON.parse(text).message || errMsg; } catch {}
        throw new Error(errMsg);
      }

      const data = await res.json();
      console.log('[BOCRA signin] Success, user:', data.user?.email, 'role:', data.user?.role);
      const user = data.user || {};

      const payload = {
        email: user.email || email,
        displayName: user.name || email.split('@')[0],
        accountType: user.role === 'staff' || user.role === 'admin' ? 'Staff' : 'Individual',
        signedInAt: new Date().toISOString(),
        userId: user.id,
        role: user.role,
      };

      try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(payload)); } catch {}

      const nextPath = nextPathFromQuery();
      console.log('[BOCRA signin] Redirecting to:', nextPath);
      window.location.href = nextPath;
    } catch (err) {
      console.error('[BOCRA signin] Error:', err);
      showError(err.message);
      if (btn) { btn.disabled = false; btn.innerHTML = 'Sign in <span aria-hidden="true">&rarr;</span>'; }
    }
  });
});
