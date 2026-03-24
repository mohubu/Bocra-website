import '@carbon/styles/css/styles.min.css';

const SESSION_KEY = 'bocra_dashboard_session';

/** Prototype counts; replace with API response when available. */
const DEFAULT_COUNTS = {
  complaints: 2,
  licences: 1,
  applications: 0,
  typeApproval: 0,
  domains: 0,
  payments: 1,
  messages: 3,
};

const ACTIONS = [
  {
    id: 'complaints',
    title: 'Complaints',
    desc: 'Track and respond to consumer complaints.',
    href: 'https://www.bocra.org.bw/',
    countKey: 'complaints',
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
    href: './signin.html',
    countKey: 'applications',
  },
  {
    id: 'type-approval',
    title: 'Type approval',
    desc: 'Equipment approvals in progress.',
    href: 'https://www.bocra.org.bw/',
    countKey: 'typeApproval',
  },
  {
    id: 'domains',
    title: '.bw domains',
    desc: 'Domain registrations linked to your account.',
    href: 'https://nic.bw/',
    countKey: 'domains',
  },
  {
    id: 'payments',
    title: 'Payments & invoices',
    desc: 'Outstanding fees and receipts.',
    href: 'https://www.bocra.org.bw/',
    countKey: 'payments',
  },
  {
    id: 'messages',
    title: 'Messages',
    desc: 'Notices and updates from BOCRA.',
    href: 'https://www.bocra.org.bw/',
    countKey: 'messages',
  },
];

function readSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function displayNameFromEmail(email) {
  if (!email || typeof email !== 'string') return 'User';
  const local = email.split('@')[0] || '';
  const words = local.replace(/[._-]+/g, ' ').trim();
  if (!words) return 'User';
  return words
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

function formatWhen(iso) {
  if (!iso) return '—';
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

function redirectToSignIn() {
  const next = encodeURIComponent('dashboard.html');
  window.location.href = `./signin.html?next=${next}`;
}

function renderDashboard(session) {
  const email = session.email || '';
  const name = session.displayName || displayNameFromEmail(email);
  const counts = { ...DEFAULT_COUNTS, ...(session.counts || {}) };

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
    const n = Number(counts[action.countKey] ?? 0);
    const safe = Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0;
    const countClass =
      safe === 0 ? 'bocra-dashboard-tile__count bocra-dashboard-tile__count--zero' : 'bocra-dashboard-tile__count';
    const label =
      safe === 0 ? `${action.title}: no pending items` : `${action.title}: ${safe} pending or in progress`;

    return `
      <li>
        <a class="bocra-dashboard-tile" href="${action.href}" data-dashboard-action="${action.id}">
          <div class="bocra-dashboard-tile__body">
            <h3 class="bocra-dashboard-tile__title">${action.title}</h3>
            <p class="bocra-dashboard-tile__desc">${action.desc}</p>
          </div>
          <span class="${countClass}" aria-label="${label}">${safe}</span>
        </a>
      </li>`;
  }).join('');
}

function setupSignOut() {
  const btn = document.getElementById('dashboard-sign-out');
  if (!btn) return;
  btn.addEventListener('click', () => {
    sessionStorage.removeItem(SESSION_KEY);
    window.location.href = './signin.html';
  });
}

function setFooterYear() {
  document.querySelectorAll('[data-bocra-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const session = readSession();
  if (!session || !session.email) {
    redirectToSignIn();
    return;
  }
  renderDashboard(session);
  setupSignOut();
  setFooterYear();
});
