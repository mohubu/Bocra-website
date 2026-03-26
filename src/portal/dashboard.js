import '@carbon/styles/css/styles.min.css';
import { requireAuth, setupSignOutButton } from '../lib/auth.js';
import { API } from '../lib/api.js';
import { injectYear } from '../lib/utils.js';

const SESSION_KEY = 'bocra_dashboard_session';

const ACTIONS = [
  {
    id: 'complaints',
    title: 'My Complaints',
    desc: 'View and track your submitted complaints.',
    href: '/portal/my-complaints.html',
    countKey: 'complaints',
  },
  {
    id: 'file-complaint',
    title: 'File a Complaint',
    desc: 'Submit a new complaint to BOCRA.',
    href: '/portal/complaints.html',
    countKey: null,
  },
  {
    id: 'track',
    title: 'Track Complaint',
    desc: 'Track any complaint by reference number.',
    href: '/portal/track-complaint.html',
    countKey: null,
  },
  {
    id: 'licences',
    title: 'My Licences',
    desc: 'Active licences, applications, and renewals.',
    href: '/portal/my-licences.html',
    countKey: 'licences',
  },
  {
    id: 'apply-licence',
    title: 'Apply for Licence',
    desc: 'Submit a new licence application.',
    href: '/portal/apply-licence.html',
    countKey: null,
  },
  {
    id: 'type-approval',
    title: 'Type Approvals',
    desc: 'Equipment type approval applications.',
    href: '/portal/my-type-approvals.html',
    countKey: 'typeApprovals',
  },
  {
    id: 'spectrum',
    title: 'Spectrum',
    desc: 'Frequency assignments and applications.',
    href: '/portal/my-spectrum.html',
    countKey: 'spectrum',
  },
  {
    id: 'notifications',
    title: 'Notifications',
    desc: 'Notices and updates from BOCRA.',
    href: '#',
    countKey: 'notifications',
  },
  {
    id: 'domains',
    title: '.bw Domains',
    desc: 'Domain registrations linked to your account.',
    href: 'https://nic.bw/',
    countKey: null,
  },
];

function readSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function displayNameFromEmail(email) {
  if (!email || typeof email !== 'string') return 'User';
  const local = email.split('@')[0] || '';
  return local.replace(/[._-]+/g, ' ').trim().split(' ')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ') || 'User';
}

function formatWhen(iso) {
  if (!iso) return '\u2014';
  try {
    const d = new Date(iso);
    return isNaN(d.getTime()) ? iso : d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  } catch { return iso; }
}

async function fetchCount(endpoint) {
  try {
    const res = await fetch(`${API}/api/${endpoint}?page=1&limit=1`, { credentials: 'include' });
    if (!res.ok) return 0;
    const data = await res.json();
    return data.total || 0;
  } catch { return 0; }
}

async function fetchNotificationCount() {
  try {
    const res = await fetch(`${API}/api/notifications?unread=true&limit=1`, { credentials: 'include' });
    if (!res.ok) return 0;
    const data = await res.json();
    return data.unreadCount || 0;
  } catch { return 0; }
}

function renderDashboard(session, counts) {
  const email = session.email || '';
  const name = session.displayName || displayNameFromEmail(email);

  const greeting = document.getElementById('dashboard-greeting');
  const subtitle = document.getElementById('dashboard-subtitle');
  if (greeting) greeting.textContent = `Welcome, ${name}`;
  if (subtitle) subtitle.textContent = 'Manage your BOCRA services and follow up on open items.';

  const elName = document.getElementById('dashboard-user-name');
  const elEmail = document.getElementById('dashboard-user-email');
  const elType = document.getElementById('dashboard-user-type');
  const elLogin = document.getElementById('dashboard-user-last-login');
  if (elName) elName.textContent = name;
  if (elEmail) elEmail.textContent = email || '\u2014';
  if (elType) elType.textContent = session.accountType || 'Individual';
  if (elLogin) elLogin.textContent = formatWhen(session.signedInAt);

  const list = document.getElementById('dashboard-action-list');
  if (!list) return;

  list.innerHTML = ACTIONS.map((action) => {
    const n = action.countKey ? Number(counts[action.countKey] ?? 0) : -1;
    const safe = n >= 0 && Number.isFinite(n) ? Math.max(0, Math.floor(n)) : -1;
    const countClass = safe === 0
      ? 'bocra-dashboard-tile__count bocra-dashboard-tile__count--zero'
      : 'bocra-dashboard-tile__count';

    const countHtml = safe >= 0
      ? `<span class="${countClass}" aria-label="${action.title}: ${safe} items">${safe}</span>`
      : '';

    return `
      <li>
        <a class="bocra-dashboard-tile" href="${action.href}" data-dashboard-action="${action.id}">
          <div class="bocra-dashboard-tile__body">
            <h3 class="bocra-dashboard-tile__title">${action.title}</h3>
            <p class="bocra-dashboard-tile__desc">${action.desc}</p>
          </div>
          ${countHtml}
        </a>
      </li>`;
  }).join('');
}

document.addEventListener('DOMContentLoaded', async () => {
  injectYear();
  const user = await requireAuth();
  if (!user) return;
  setupSignOutButton('#dashboard-sign-out');

  const session = readSession();
  const [complaints, licences, typeApprovals, spectrum, notifs] = await Promise.all([
    fetchCount('complaints'),
    fetchCount('licences'),
    fetchCount('type-approvals'),
    fetchCount('spectrum'),
    fetchNotificationCount(),
  ]);
  const counts = { complaints, licences, typeApprovals, spectrum, notifications: notifs };

  renderDashboard(session || { email: user.email, displayName: user.name }, counts);
});
