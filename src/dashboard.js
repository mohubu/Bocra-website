import '@carbon/styles/css/styles.min.css';

const API = 'http://localhost:3000';
const SESSION_KEY = 'bocra_dashboard_session';

const ACTIONS = [
  {
    id: 'complaints',
    title: 'My Complaints',
    desc: 'View and track your submitted complaints.',
    href: './my-complaints.html',
    countKey: 'complaints',
  },
  {
    id: 'file-complaint',
    title: 'File a Complaint',
    desc: 'Submit a new complaint to BOCRA.',
    href: './complaints.html',
    countKey: null,
  },
  {
    id: 'track',
    title: 'Track Complaint',
    desc: 'Track any complaint by reference number.',
    href: './track-complaint.html',
    countKey: null,
  },
  {
    id: 'licences',
    title: 'Licences',
    desc: 'Active licences and renewals due.',
    href: './ict-licensing-frameworks.html',
    countKey: 'licences',
  },
  {
    id: 'applications',
    title: 'Applications',
    desc: 'Draft and submitted licence applications.',
    href: './dashboard.html',
    countKey: 'applications',
  },
  {
    id: 'type-approval',
    title: 'Type Approval',
    desc: 'Equipment approvals in progress.',
    href: './dashboard.html',
    countKey: 'typeApproval',
  },
  {
    id: 'domains',
    title: '.bw Domains',
    desc: 'Domain registrations linked to your account.',
    href: 'https://nic.bw/',
    countKey: 'domains',
  },
  {
    id: 'payments',
    title: 'Payments & Invoices',
    desc: 'Outstanding fees and receipts.',
    href: './dashboard.html',
    countKey: 'payments',
  },
  {
    id: 'messages',
    title: 'Messages',
    desc: 'Notices and updates from BOCRA.',
    href: './dashboard.html',
    countKey: 'messages',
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
  if (!iso) return '—';
  try {
    const d = new Date(iso);
    return isNaN(d.getTime()) ? iso : d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  } catch { return iso; }
}

function redirectToSignIn() {
  window.location.href = './signin.html?next=dashboard.html';
}

async function fetchComplaintCount() {
  try {
    const res = await fetch(`${API}/api/complaints?page=1&limit=1`, { credentials: 'include' });
    if (!res.ok) return 0;
    const data = await res.json();
    return data.total || 0;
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
  if (elEmail) elEmail.textContent = email || '—';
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

function setupSignOut() {
  const btn = document.getElementById('dashboard-sign-out');
  if (!btn) return;
  btn.addEventListener('click', async () => {
    try { await fetch(`${API}/api/auth/sign-out`, { method: 'POST', credentials: 'include' }); } catch {}
    sessionStorage.removeItem(SESSION_KEY);
    window.location.href = './signin.html';
  });
}

function setFooterYear() {
  document.querySelectorAll('[data-bocra-year]').forEach(el => {
    el.textContent = String(new Date().getFullYear());
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  const session = readSession();
  if (!session || !session.email) {
    redirectToSignIn();
    return;
  }

  // Fetch real complaint count from API
  const complaintCount = await fetchComplaintCount();
  const counts = { complaints: complaintCount, licences: 0, applications: 0, typeApproval: 0, domains: 0, payments: 0, messages: 0 };

  renderDashboard(session, counts);
  setupSignOut();
  setFooterYear();
});
