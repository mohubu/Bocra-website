import { API } from './api.js';

const SESSION_KEY = 'bocra_dashboard_session';

export async function getSession() {
  try {
    const res = await fetch(`${API}/api/auth/get-session`, { credentials: 'include' });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.user || null;
  } catch {
    return null;
  }
}

export async function requireAuth() {
  const user = await getSession();
  if (!user) {
    const returnTo = window.location.pathname + window.location.search;
    window.location.href = `/auth/signin.html?next=${encodeURIComponent(returnTo)}`;
    return null;
  }
  document.body.classList.add('bocra-authed');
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
