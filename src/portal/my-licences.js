import '@carbon/styles/css/styles.min.css';
import { requireAuth, setupSignOutButton } from '../lib/auth.js';
import { API } from '../lib/api.js';
import { formatDate, injectYear } from '../lib/utils.js';

const STATUS_LABELS = {
  draft: 'Draft',
  submitted: 'Submitted',
  under_review: 'Under review',
  technical_assessment: 'Technical assessment',
  consultation: 'Consultation',
  approved: 'Approved',
  rejected: 'Rejected',
  expired: 'Expired',
  suspended: 'Suspended',
  revoked: 'Revoked',
};

const STATUS_COLORS = {
  draft: '#6f6f6f',
  submitted: '#0043ce',
  under_review: '#005d5d',
  technical_assessment: '#8a3ffc',
  consultation: '#a56eff',
  approved: '#198038',
  rejected: '#da1e28',
  expired: '#8d8d8d',
  suspended: '#ff832b',
  revoked: '#da1e28',
};

let currentPage = 1;
const LIMIT = 10;
let totalPages = 1;

async function loadLicences() {
  const loading = document.getElementById('lic-loading');
  const empty = document.getElementById('lic-empty');
  const tableWrap = document.getElementById('lic-table-wrap');
  const pagination = document.getElementById('lic-pagination');

  loading.hidden = false;
  empty.hidden = true;
  tableWrap.hidden = true;
  pagination.hidden = true;

  const status = document.getElementById('lic-status')?.value || 'all';
  const category = document.getElementById('lic-category')?.value || 'all';

  const params = new URLSearchParams({
    page: String(currentPage),
    limit: String(LIMIT),
  });
  if (status !== 'all') params.set('status', status);
  if (category !== 'all') params.set('category', category);

  try {
    const res = await fetch(`${API}/api/licences?${params}`, { credentials: 'include' });
    if (!res.ok) throw new Error(`Error ${res.status}`);
    const data = await res.json();

    loading.hidden = true;

    if (!data.licences || data.licences.length === 0) {
      if (currentPage === 1 && status === 'all' && category === 'all') {
        empty.hidden = false;
      } else {
        empty.hidden = false;
        empty.querySelector('p').textContent = 'No licences match your filters.';
      }
      return;
    }

    totalPages = data.totalPages || 1;

    const tbody = document.getElementById('lic-tbody');
    tbody.innerHTML = data.licences.map((l) => {
      const statusColor = STATUS_COLORS[l.status] || '#525252';
      const statusLabel = STATUS_LABELS[l.status] || l.status;
      return `
        <tr>
          <td><code class="lic-ref">${l.referenceNumber}</code></td>
          <td>${l.category || '&mdash;'}</td>
          <td>${l.licenceType || '&mdash;'}</td>
          <td>${l.companyName || '&mdash;'}</td>
          <td><span class="lic-status-badge" style="background:${statusColor}">${statusLabel}</span></td>
          <td>${formatDate(l.createdAt)}</td>
          <td>
            <a href="/portal/verify-licence.html?ref=${encodeURIComponent(l.referenceNumber)}" class="lic-view-link">View &rarr;</a>
          </td>
        </tr>`;
    }).join('');

    tableWrap.hidden = false;

    if (totalPages > 1) {
      pagination.hidden = false;
      document.getElementById('lic-page-info').textContent = `Page ${currentPage} of ${totalPages}`;
      document.getElementById('lic-prev').disabled = currentPage <= 1;
      document.getElementById('lic-next').disabled = currentPage >= totalPages;
    }
  } catch (e) {
    loading.hidden = true;
    empty.hidden = false;
    empty.querySelector('p').textContent = `Failed to load licences: ${e.message}`;
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  injectYear();
  const user = await requireAuth();
  if (!user) return;

  setupSignOutButton();

  document.getElementById('lic-status')?.addEventListener('change', () => { currentPage = 1; loadLicences(); });
  document.getElementById('lic-category')?.addEventListener('change', () => { currentPage = 1; loadLicences(); });

  document.getElementById('lic-prev')?.addEventListener('click', () => { if (currentPage > 1) { currentPage--; loadLicences(); } });
  document.getElementById('lic-next')?.addEventListener('click', () => { if (currentPage < totalPages) { currentPage++; loadLicences(); } });

  loadLicences();
});
