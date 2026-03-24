import '@carbon/styles/css/styles.min.css';

const API = 'http://localhost:3000';

const STATUS_LABELS = {
  submitted: 'Submitted',
  under_review: 'Under review',
  investigation: 'Investigation',
  resolved: 'Resolved',
  closed: 'Closed',
  rejected: 'Rejected',
};

const STATUS_COLORS = {
  submitted: '#0043ce',
  under_review: '#005d5d',
  investigation: '#8a3ffc',
  resolved: '#198038',
  closed: '#6f6f6f',
  rejected: '#da1e28',
};

function formatDate(ts) {
  if (!ts) return '—';
  const d = new Date(typeof ts === 'number' ? ts * 1000 : ts);
  if (isNaN(d.getTime())) return String(ts);
  return d.toLocaleDateString(undefined, { dateStyle: 'medium' });
}

function formatDateTime(ts) {
  if (!ts) return '—';
  const d = new Date(typeof ts === 'number' ? ts * 1000 : ts);
  if (isNaN(d.getTime())) return String(ts);
  return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

function showError(msg) {
  const el = document.getElementById('track-error');
  el.textContent = msg;
  el.hidden = false;
  document.getElementById('track-result').hidden = true;
}

async function trackComplaint(ref) {
  if (!ref) return showError('Please enter a reference number.');

  document.getElementById('track-error').hidden = true;
  document.getElementById('track-result').hidden = true;

  try {
    const res = await fetch(`${API}/api/complaints/track/${encodeURIComponent(ref)}`);
    if (res.status === 404) return showError('No complaint found with that reference number. Please check and try again.');
    if (!res.ok) throw new Error(`Server error (${res.status})`);

    const data = await res.json();

    document.getElementById('result-ref').textContent = data.referenceNumber;
    document.getElementById('result-provider').textContent = data.serviceProvider;
    document.getElementById('result-subject').textContent = data.subject;
    document.getElementById('result-type').textContent = data.serviceType;
    document.getElementById('result-date').textContent = formatDate(data.createdAt);

    const statusEl = document.getElementById('result-status');
    statusEl.textContent = STATUS_LABELS[data.status] || data.status;
    statusEl.style.background = STATUS_COLORS[data.status] || '#525252';

    // Timeline
    const timeline = document.getElementById('result-timeline');
    const updates = data.updates || [];
    if (updates.length === 0) {
      timeline.innerHTML = '<li class="track-timeline__item"><p class="track-timeline__note">No updates yet.</p></li>';
    } else {
      timeline.innerHTML = updates.map((u) => `
        <li class="track-timeline__item">
          <div class="track-timeline__dot" style="background:${STATUS_COLORS[u.newStatus] || '#525252'}"></div>
          <div class="track-timeline__content">
            <strong class="track-timeline__status">${STATUS_LABELS[u.newStatus] || u.newStatus}</strong>
            <time class="track-timeline__time">${formatDateTime(u.createdAt)}</time>
            ${u.note ? `<p class="track-timeline__note">${u.note}</p>` : ''}
          </div>
        </li>
      `).join('');
    }

    document.getElementById('track-result').hidden = false;
  } catch (e) {
    showError(e.message);
  }
}

async function checkAuthAndUpdateNav() {
  try {
    const res = await fetch(`${API}/api/auth/get-session`, { credentials: 'include' });
    if (!res.ok) return;
    const data = await res.json();
    if (!data?.user) return;

    // User is authenticated — swap to dashboard nav
    const brand = document.getElementById('header-brand');
    if (brand) brand.href = './dashboard.html';

    const breadcrumbNav = document.querySelector('.bocra-breadcrumb-nav');
    if (breadcrumbNav) {
      const homeLink = breadcrumbNav.querySelector('a');
      if (homeLink) {
        homeLink.href = './dashboard.html';
        homeLink.textContent = 'Dashboard';
      }
    }

    const actions = document.getElementById('header-actions');
    if (actions) {
      actions.innerHTML = `
        <a href="./dashboard.html" class="bocra-dashboard-header__link">Dashboard</a>
        <a href="./my-complaints.html" class="bocra-dashboard-header__link">My Complaints</a>
        <a href="./account.html" class="bocra-dashboard-header__link">Account</a>
        <button type="button" class="bocra-dashboard-header__signout" id="btn-sign-out">Sign out</button>
      `;
      document.getElementById('btn-sign-out')?.addEventListener('click', async () => {
        await fetch(`${API}/api/auth/sign-out`, { method: 'POST', credentials: 'include' });
        window.location.href = './index.html';
      });
    }

    const footerNav = document.getElementById('footer-nav');
    if (footerNav) {
      footerNav.innerHTML = `
        <a href="https://www.bocra.org.bw/">bocra.org.bw</a>
        <a href="./dashboard.html">Dashboard</a>
      `;
    }
  } catch {
    // Not authenticated — keep public nav
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-bocra-year]').forEach(el => { el.textContent = String(new Date().getFullYear()); });

  // Check auth state and update nav accordingly
  checkAuthAndUpdateNav();

  // Check URL param
  const params = new URLSearchParams(window.location.search);
  const refParam = params.get('ref');
  if (refParam) {
    document.getElementById('refInput').value = refParam;
    trackComplaint(refParam);
  }

  document.getElementById('btn-track')?.addEventListener('click', () => {
    trackComplaint((document.getElementById('refInput')?.value || '').trim());
  });

  document.getElementById('refInput')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      trackComplaint((document.getElementById('refInput')?.value || '').trim());
    }
  });
});
