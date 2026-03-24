import '@carbon/styles/css/styles.min.css';

const API = 'http://localhost:3000';
const SESSION_KEY = 'bocra_dashboard_session';

async function checkAuth() {
  try {
    const res = await fetch(`${API}/api/auth/get-session`, { credentials: 'include' });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.user || null;
  } catch { return null; }
}

function setupSignOut() {
  document.getElementById('btn-sign-out')?.addEventListener('click', async () => {
    try { await fetch(`${API}/api/auth/sign-out`, { method: 'POST', credentials: 'include' }); } catch {}
    sessionStorage.removeItem(SESSION_KEY);
    window.location.href = './signin.html';
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  const user = await checkAuth();
  if (!user) {
    window.location.href = './signin.html?next=account.html';
    return;
  }

  document.querySelectorAll('[data-bocra-year]').forEach(el => { el.textContent = String(new Date().getFullYear()); });
  setupSignOut();

  // Populate profile
  document.getElementById('profile-name').value = user.name || '';
  document.getElementById('profile-email').value = user.email || '';
  document.getElementById('profile-phone').value = user.phone || '';

  // Profile form
  document.getElementById('profile-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const msgEl = document.getElementById('profile-msg');
    msgEl.hidden = true;

    const name = document.getElementById('profile-name').value.trim();
    const phone = document.getElementById('profile-phone').value.trim();

    try {
      const res = await fetch(`${API}/api/auth/update-user`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone: phone || undefined }),
      });

      if (!res.ok) throw new Error('Failed to update profile.');

      // Update session storage
      try {
        const session = JSON.parse(sessionStorage.getItem(SESSION_KEY) || '{}');
        session.displayName = name;
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
      } catch {}

      msgEl.textContent = 'Profile updated successfully.';
      msgEl.hidden = false;
    } catch (err) {
      msgEl.textContent = err.message;
      msgEl.className = 'auth-error';
      msgEl.hidden = false;
    }
  });

  // Change password form
  document.getElementById('password-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errorEl = document.getElementById('password-error');
    const successEl = document.getElementById('password-success');
    errorEl.hidden = true;
    successEl.hidden = true;

    const currentPassword = document.getElementById('pw-current').value;
    const newPassword = document.getElementById('pw-new').value;
    const confirmPassword = document.getElementById('pw-confirm').value;

    if (!currentPassword) { errorEl.textContent = 'Please enter your current password.'; errorEl.hidden = false; return; }
    if (!newPassword || newPassword.length < 8) { errorEl.textContent = 'New password must be at least 8 characters.'; errorEl.hidden = false; return; }
    if (newPassword !== confirmPassword) { errorEl.textContent = 'New passwords do not match.'; errorEl.hidden = false; return; }

    try {
      const res = await fetch(`${API}/api/auth/change-password`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Failed to change password. Check your current password.');
      }

      successEl.textContent = 'Password changed successfully.';
      successEl.hidden = false;
      document.getElementById('pw-current').value = '';
      document.getElementById('pw-new').value = '';
      document.getElementById('pw-confirm').value = '';
    } catch (err) {
      errorEl.textContent = err.message;
      errorEl.hidden = false;
    }
  });

  // Revoke other sessions
  document.getElementById('btn-revoke-sessions')?.addEventListener('click', async () => {
    try {
      await fetch(`${API}/api/auth/revoke-other-sessions`, { method: 'POST', credentials: 'include' });
      const msgEl = document.getElementById('sessions-msg');
      msgEl.textContent = 'All other sessions have been signed out.';
      msgEl.hidden = false;
    } catch {}
  });

  // Delete account
  document.getElementById('btn-delete-account')?.addEventListener('click', async () => {
    const confirmed = window.confirm(
      'Are you sure you want to permanently delete your BOCRA account? This action cannot be undone.'
    );
    if (!confirmed) return;

    const doubleConfirm = window.confirm(
      'This is your final warning. All your complaints, applications, and data will be permanently deleted. Proceed?'
    );
    if (!doubleConfirm) return;

    try {
      const res = await fetch(`${API}/api/auth/delete-user`, {
        method: 'POST',
        credentials: 'include',
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Failed to delete account.');
      }

      sessionStorage.removeItem(SESSION_KEY);
      window.location.href = './signin.html';
    } catch (err) {
      const errorEl = document.getElementById('delete-error');
      errorEl.textContent = err.message;
      errorEl.hidden = false;
    }
  });
});
