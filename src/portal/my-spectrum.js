import '@carbon/styles/css/styles.min.css';
import { requireAuth, setupSignOutButton } from '../lib/auth.js';
import { API } from '../lib/api.js';
import { formatDate, injectYear } from '../lib/utils.js';

const STATUS_LABELS = {
  submitted: 'Submitted',
  coordination: 'Coordination',
  technical_review: 'Technical review',
  assigned: 'Assigned',
  rejected: 'Rejected',
  expired: 'Expired',
};

const STATUS_COLORS = {
  submitted: '#0043ce',
  coordination: '#005d5d',
  technical_review: '#8a3ffc',
  assigned: '#198038',
  rejected: '#da1e28',
  expired: '#8d8d8d',
};

const LICENCE_LABELS = {
  point_to_point: 'Point to point',
  point_to_multipoint: 'Point to multipoint',
  aircraft_radio: 'Aircraft radio',
  amateur_radio: 'Amateur radio',
  cb_radio: 'CB radio',
  private_radio: 'Private radio',
  radio_frequency: 'Radio frequency',
  radio_dealer: 'Radio dealer',
};

let currentPage = 1;
const LIMIT = 10;
let totalPages = 1;

async function loadSpectrum() {
  const loading = document.getElementById('sp-loading');
  const empty = document.getElementById('sp-empty');
  const tableWrap = document.getElementById('sp-table-wrap');
  const pagination = document.getElementById('sp-pagination');

  loading.hidden = false;
  empty.hidden = true;
  tableWrap.hidden = true;
  pagination.hidden = true;

  const status = document.getElementById('sp-status')?.value || 'all';
  const licenceType = document.getElementById('sp-licence-type')?.value || 'all';

  const params = new URLSearchParams({
    page: String(currentPage),
    limit: String(LIMIT),
  });
  if (status !== 'all') params.set('status', status);
  if (licenceType !== 'all') params.set('licenceType', licenceType);

  try {
    const res = await fetch(`${API}/api/spectrum?${params}`, { credentials: 'include' });
    if (!res.ok) throw new Error(`Error ${res.status}`);
    const data = await res.json();

    loading.hidden = true;

    if (!data.spectrumAssignments || data.spectrumAssignments.length === 0) {
      empty.hidden = false;
      if (currentPage !== 1 || status !== 'all' || licenceType !== 'all') {
        empty.querySelector('p').textContent = 'No spectrum assignments match your filters.';
      }
      return;
    }

    totalPages = data.totalPages || 1;

    const tbody = document.getElementById('sp-tbody');
    tbody.innerHTML = data.spectrumAssignments.map((s) => {
      const statusColor = STATUS_COLORS[s.status] || '#525252';
      const statusLabel = STATUS_LABELS[s.status] || s.status;
      const licenceLabel = LICENCE_LABELS[s.licenceType] || s.licenceType;
      return `
        <tr>
          <td><code class="sp-ref">${s.referenceNumber}</code></td>
          <td>${licenceLabel}</td>
          <td>${s.frequencyBand || '&mdash;'}</td>
          <td><span class="sp-status-badge" style="background:${statusColor}">${statusLabel}</span></td>
          <td>${s.assignedFrequency || '&mdash;'}</td>
          <td>${formatDate(s.createdAt)}</td>
          <td>
            <a href="/portal/my-spectrum.html?ref=${encodeURIComponent(s.referenceNumber)}" class="sp-view-link">View &rarr;</a>
          </td>
        </tr>`;
    }).join('');

    tableWrap.hidden = false;

    if (totalPages > 1) {
      pagination.hidden = false;
      document.getElementById('sp-page-info').textContent = `Page ${currentPage} of ${totalPages}`;
      document.getElementById('sp-prev').disabled = currentPage <= 1;
      document.getElementById('sp-next').disabled = currentPage >= totalPages;
    }
  } catch (e) {
    loading.hidden = true;
    empty.hidden = false;
    empty.querySelector('p').textContent = `Failed to load spectrum assignments: ${e.message}`;
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  injectYear();
  const user = await requireAuth();
  if (!user) return;

  setupSignOutButton();

  document.getElementById('sp-status')?.addEventListener('change', () => { currentPage = 1; loadSpectrum(); });
  document.getElementById('sp-licence-type')?.addEventListener('change', () => { currentPage = 1; loadSpectrum(); });

  document.getElementById('sp-prev')?.addEventListener('click', () => { if (currentPage > 1) { currentPage--; loadSpectrum(); } });
  document.getElementById('sp-next')?.addEventListener('click', () => { if (currentPage < totalPages) { currentPage++; loadSpectrum(); } });

  loadSpectrum();
});
