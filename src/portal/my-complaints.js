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

let currentPage = 1;
const LIMIT = 10;
let totalPages = 1;

function formatDate(ts) {
  if (!ts) return '—';
  const d = new Date(typeof ts === 'number' ? ts * 1000 : ts);
  if (isNaN(d.getTime())) return String(ts);
  return d.toLocaleDateString(undefined, { dateStyle: 'medium' });
}

async function checkAuth() {
  try {
    const res = await fetch(`${API}/api/auth/get-session`, { credentials: 'include' });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.user || null;
  } catch {
    return null;
  }
}

async function loadComplaints() {
  const loading = document.getElementById('mc-loading');
  const empty = document.getElementById('mc-empty');
  const tableWrap = document.getElementById('mc-table-wrap');
  const pagination = document.getElementById('mc-pagination');

  loading.hidden = false;
  empty.hidden = true;
  tableWrap.hidden = true;
  pagination.hidden = true;

  const status = document.getElementById('mc-status')?.value || 'all';
  const search = (document.getElementById('mc-search')?.value || '').trim();

  const params = new URLSearchParams({
    page: String(currentPage),
    limit: String(LIMIT),
  });
  if (status !== 'all') params.set('status', status);
  if (search) params.set('search', search);

  try {
    const res = await fetch(`${API}/api/complaints?${params}`, { credentials: 'include' });
    if (!res.ok) throw new Error(`Error ${res.status}`);
    const data = await res.json();

    loading.hidden = true;

    if (!data.complaints || data.complaints.length === 0) {
      if (currentPage === 1 && !search && status === 'all') {
        empty.hidden = false;
      } else {
        empty.hidden = false;
        empty.querySelector('p').textContent = 'No complaints match your filters.';
      }
      return;
    }

    totalPages = data.totalPages || 1;

    const tbody = document.getElementById('mc-tbody');
    tbody.innerHTML = data.complaints.map((c) => {
      const statusColor = STATUS_COLORS[c.status] || '#525252';
      const statusLabel = STATUS_LABELS[c.status] || c.status;
      return `
        <tr>
          <td><code class="mc-ref">${c.referenceNumber}</code></td>
          <td>${c.subject}</td>
          <td>${c.serviceProvider}</td>
          <td><span class="mc-status-badge" style="background:${statusColor}">${statusLabel}</span></td>
          <td>${formatDate(c.createdAt)}</td>
          <td>
            <a href="./track-complaint.html?ref=${encodeURIComponent(c.referenceNumber)}" class="mc-view-link">Track &rarr;</a>
          </td>
        </tr>`;
    }).join('');

    tableWrap.hidden = false;

    // Pagination
    if (totalPages > 1) {
      pagination.hidden = false;
      document.getElementById('mc-page-info').textContent = `Page ${currentPage} of ${totalPages}`;
      document.getElementById('mc-prev').disabled = currentPage <= 1;
      document.getElementById('mc-next').disabled = currentPage >= totalPages;
    }
  } catch (e) {
    loading.hidden = true;
    empty.hidden = false;
    empty.querySelector('p').textContent = `Failed to load complaints: ${e.message}`;
  }
}

function setupSignOut() {
  const btn = document.getElementById('btn-sign-out');
  if (!btn) return;
  btn.addEventListener('click', async () => {
    try { await fetch(`${API}/api/auth/sign-out`, { method: 'POST', credentials: 'include' }); } catch {}
    sessionStorage.removeItem('bocra_dashboard_session');
    window.location.href = './signin.html';
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  const user = await checkAuth();
  if (!user) {
    window.location.href = './signin.html?next=my-complaints.html';
    return;
  }

  document.querySelectorAll('[data-bocra-year]').forEach(el => { el.textContent = String(new Date().getFullYear()); });
  setupSignOut();

  // Filters
  document.getElementById('mc-status')?.addEventListener('change', () => { currentPage = 1; loadComplaints(); });
  let searchTimeout;
  document.getElementById('mc-search')?.addEventListener('input', () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => { currentPage = 1; loadComplaints(); }, 400);
  });

  // Pagination
  document.getElementById('mc-prev')?.addEventListener('click', () => { if (currentPage > 1) { currentPage--; loadComplaints(); } });
  document.getElementById('mc-next')?.addEventListener('click', () => { if (currentPage < totalPages) { currentPage++; loadComplaints(); } });

  loadComplaints();
});
