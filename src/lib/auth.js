import { API } from './api.js';

const SESSION_KEY = 'bocra_dashboard_session';

export async function getSession() {
  const res = await fetch(`${API}/api/auth/get-session`, { credentials: 'include' });
  if (!res.ok) return null;
  const data = await res.json();
  return data?.user || null;
}

export async function requireAuth() {
  const user = await getSession();
  if (!user) {
    const current = window.location.pathname.split('/').pop() || '';
    window.location.href = `/auth/signin.html?next=${encodeURIComponent(current)}`;
    return null;
  }
  return user;
}

export async function signOut() {
  try { await fetch(`${API}/api/auth/sign-out`, { method: 'POST', credentials: 'include' }); } catch {}
  sessionStorage.removeItem(SESSION_KEY);
  window.location.href = '/auth/signin.html';
}

export function setupSignOutButton(selector = '#btn-sign-out') {
  document.querySelector(selector)?.addEventListener('click', signOut);
}
