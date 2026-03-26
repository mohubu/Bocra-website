import '@carbon/styles/css/styles.min.css';
import { requireAuth, setupSignOutButton } from '../lib/auth.js';
import { API } from '../lib/api.js';
import { formatDate, injectYear } from '../lib/utils.js';

const STATUS_LABELS = {
  submitted: 'Submitted',
  under_review: 'Under review',
  testing: 'Testing',
  approved: 'Approved',
  rejected: 'Rejected',
};

const STATUS_COLORS = {
  submitted: '#0043ce',
  under_review: '#005d5d',
  testing: '#8a3ffc',
  approved: '#198038',
  rejected: '#da1e28',
};

let currentPage = 1;
const LIMIT = 10;
let totalPages = 1;

async function loadTypeApprovals() {
  const loading = document.getElementById('ta-loading');
  const empty = document.getElementById('ta-empty');
  const tableWrap = document.getElementById('ta-table-wrap');
  const pagination = document.getElementById('ta-pagination');

  loading.hidden = false;
  empty.hidden = true;
  tableWrap.hidden = true;
  pagination.hidden = true;

  const status = document.getElementById('ta-status')?.value || 'all';

  const params = new URLSearchParams({
    page: String(currentPage),
    limit: String(LIMIT),
  });
  if (status !== 'all') params.set('status', status);

  try {
    const res = await fetch(`${API}/api/type-approvals?${params}`, { credentials: 'include' });
    if (!res.ok) throw new Error(`Error ${res.status}`);
    const data = await res.json();

    loading.hidden = true;

    if (!data.typeApprovals || data.typeApprovals.length === 0) {
      empty.hidden = false;
      if (currentPage !== 1 || status !== 'all') {
        empty.querySelector('p').textContent = 'No type approvals match your filters.';
      }
      return;
    }

    totalPages = data.totalPages || 1;

    const tbody = document.getElementById('ta-tbody');
    tbody.innerHTML = data.typeApprovals.map((t) => {
      const statusColor = STATUS_COLORS[t.status] || '#525252';
      const statusLabel = STATUS_LABELS[t.status] || t.status;
      return `
        <tr>
          <td><code class="ta-ref">${t.referenceNumber}</code></td>
          <td>${t.deviceName}</td>
          <td>${t.modelNumber}</td>
          <td>${t.manufacturer}</td>
          <td><span class="ta-status-badge" style="background:${statusColor}">${statusLabel}</span></td>
          <td>${formatDate(t.createdAt)}</td>
          <td>
            <a href="/portal/my-type-approvals.html?ref=${encodeURIComponent(t.referenceNumber)}" class="ta-view-link">View &rarr;</a>
          </td>
        </tr>`;
    }).join('');

    tableWrap.hidden = false;

    if (totalPages > 1) {
      pagination.hidden = false;
      document.getElementById('ta-page-info').textContent = `Page ${currentPage} of ${totalPages}`;
      document.getElementById('ta-prev').disabled = currentPage <= 1;
      document.getElementById('ta-next').disabled = currentPage >= totalPages;
    }
  } catch (e) {
    loading.hidden = true;
    empty.hidden = false;
    empty.querySelector('p').textContent = `Failed to load type approvals: ${e.message}`;
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  injectYear();
  const user = await requireAuth();
  if (!user) return;

  setupSignOutButton();

  document.getElementById('ta-status')?.addEventListener('change', () => { currentPage = 1; loadTypeApprovals(); });

  document.getElementById('ta-prev')?.addEventListener('click', () => { if (currentPage > 1) { currentPage--; loadTypeApprovals(); } });
  document.getElementById('ta-next')?.addEventListener('click', () => { if (currentPage < totalPages) { currentPage++; loadTypeApprovals(); } });

  loadTypeApprovals();
});
