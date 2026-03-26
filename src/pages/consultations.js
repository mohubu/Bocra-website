import { API } from '../lib/api.js';
import { formatDate, injectYear } from '../lib/utils.js';
import { getSession } from '../lib/auth.js';

/* ── Status colour map ── */
const STATUS_COLORS = {
  draft: '#6f6f6f',
  open: '#198038',
  closed: '#8d8d8d',
  decided: '#0043ce',
};

const SECTOR_COLORS = {
  telecoms: '#0043ce',
  broadcasting: '#8a3ffc',
  postal: '#005d5d',
  spectrum: '#ff832b',
  internet: '#198038',
  general: '#525252',
};

/* ── DOM refs ── */
const $cards = document.getElementById('consult-cards');
const $loading = document.getElementById('consult-loading');
const $empty = document.getElementById('consult-empty');
const $pagination = document.getElementById('consult-pagination');
const $sectorFilter = document.getElementById('filter-sector');
const $statusFilter = document.getElementById('filter-status');
const $listView = document.getElementById('consult-list-view');
const $detailView = document.getElementById('consult-detail-view');
const $detailContent = document.getElementById('consult-detail-content');
const $backBtn = document.getElementById('consult-back-btn');

let currentPage = 1;
const PAGE_SIZE = 10;

/* ── Helpers ── */
function badge(text, color) {
  return `<span class="consult-badge" style="background:${color};color:#fff">${text}</span>`;
}

function sectorBadge(sector) {
  const s = (sector || 'general').toLowerCase();
  return badge(s.charAt(0).toUpperCase() + s.slice(1), SECTOR_COLORS[s] || '#525252');
}

function statusBadge(status) {
  const s = (status || 'draft').toLowerCase();
  return badge(s.charAt(0).toUpperCase() + s.slice(1), STATUS_COLORS[s] || '#6f6f6f');
}

function excerpt(text, len = 160) {
  if (!text) return '';
  return text.length > len ? text.slice(0, len) + '...' : text;
}

/* ── Fetch list ── */
async function fetchConsultations() {
  $loading.hidden = false;
  $empty.hidden = true;
  $cards.innerHTML = '';
  $pagination.innerHTML = '';

  const params = new URLSearchParams({ page: currentPage, limit: PAGE_SIZE });
  const sector = $sectorFilter.value;
  const status = $statusFilter.value;
  if (sector) params.set('sector', sector);
  if (status) params.set('status', status);

  try {
    const res = await fetch(`${API}/api/consultations?${params}`);
    if (!res.ok) throw new Error('Failed to load consultations');
    const data = await res.json();

    $loading.hidden = true;

    if (!data.consultations || data.consultations.length === 0) {
      $empty.hidden = false;
      return;
    }

    renderCards(data.consultations);
    renderPagination(data.page, data.totalPages);
  } catch (err) {
    $loading.hidden = true;
    $empty.hidden = false;
    $empty.textContent = 'Error loading consultations. Please try again later.';
    console.error(err);
  }
}

/* ── Render cards ── */
function renderCards(consultations) {
  $cards.innerHTML = consultations.map(c => `
    <article class="consult-card" data-id="${c._id || c.id}" tabindex="0" role="button" aria-label="View consultation: ${c.title}">
      <div class="consult-card__header">
        <div class="consult-card__badges">
          ${sectorBadge(c.sector)}
          ${statusBadge(c.status)}
        </div>
      </div>
      <h3 class="consult-card__title">${c.title}</h3>
      <p class="consult-card__excerpt">${excerpt(c.description)}</p>
      <div class="consult-card__dates">
        <span><strong>Opens:</strong> ${formatDate(c.opensAt || c.createdAt)}</span>
        <span><strong>Closes:</strong> ${formatDate(c.closesAt)}</span>
      </div>
    </article>
  `).join('');

  $cards.querySelectorAll('.consult-card').forEach(card => {
    card.addEventListener('click', () => showDetail(card.dataset.id));
    card.addEventListener('keydown', e => { if (e.key === 'Enter') showDetail(card.dataset.id); });
  });
}

/* ── Pagination ── */
function renderPagination(page, totalPages) {
  if (totalPages <= 1) return;
  let html = '';
  if (page > 1) html += `<button class="consult-page-btn" data-page="${page - 1}">Previous</button>`;
  for (let i = 1; i <= totalPages; i++) {
    html += `<button class="consult-page-btn${i === page ? ' consult-page-btn--active' : ''}" data-page="${i}">${i}</button>`;
  }
  if (page < totalPages) html += `<button class="consult-page-btn" data-page="${page + 1}">Next</button>`;

  $pagination.innerHTML = html;
  $pagination.querySelectorAll('.consult-page-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      currentPage = Number(btn.dataset.page);
      fetchConsultations();
    });
  });
}

/* ── Detail view ── */
async function showDetail(id) {
  $listView.hidden = true;
  $detailView.hidden = false;
  $detailContent.innerHTML = '<p class="consult-loading">Loading consultation details...</p>';
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Update URL
  const url = new URL(window.location);
  url.searchParams.set('id', id);
  history.pushState({}, '', url);

  try {
    const res = await fetch(`${API}/api/consultations/${id}`);
    if (!res.ok) throw new Error('Failed to load consultation');
    const c = await res.json();

    const user = await getSession();
    const isOpen = (c.status || '').toLowerCase() === 'open';

    let responseFormHTML = '';
    if (isOpen && user) {
      responseFormHTML = `
        <div class="consult-respond">
          <h3>Submit your response</h3>
          <form id="consult-respond-form" class="consult-respond-form">
            <div class="consult-form-group">
              <label for="resp-org">Organisation name</label>
              <input type="text" id="resp-org" name="organisationName" required />
            </div>
            <div class="consult-form-group">
              <label for="resp-sector">Sector</label>
              <select id="resp-sector" name="sector" required>
                <option value="">Select sector</option>
                <option value="telecoms">Telecoms</option>
                <option value="broadcasting">Broadcasting</option>
                <option value="postal">Postal</option>
                <option value="spectrum">Spectrum</option>
                <option value="internet">Internet</option>
                <option value="general">General</option>
              </select>
            </div>
            <div class="consult-form-group">
              <label for="resp-text">Response</label>
              <textarea id="resp-text" name="responseText" rows="6" required></textarea>
            </div>
            <div class="consult-form-group consult-form-group--checkbox">
              <label>
                <input type="checkbox" id="resp-confidential" name="isConfidential" />
                Mark this response as confidential
              </label>
            </div>
            <button type="submit" class="consult-submit-btn">Submit response</button>
            <div id="consult-respond-msg" class="consult-respond-msg" hidden></div>
          </form>
        </div>
      `;
    } else if (isOpen && !user) {
      responseFormHTML = `
        <div class="consult-respond">
          <h3>Submit your response</h3>
          <p><a href="/auth/signin.html?next=${encodeURIComponent('/consultations.html?id=' + id)}">Sign in</a> to submit a response to this consultation.</p>
        </div>
      `;
    }

    $detailContent.innerHTML = `
      <div class="consult-detail">
        <div class="consult-detail__badges">
          ${sectorBadge(c.sector)}
          ${statusBadge(c.status)}
        </div>
        <h2 class="consult-detail__title" id="consult-detail-title">${c.title}</h2>
        <div class="consult-detail__dates">
          <span><strong>Opens:</strong> ${formatDate(c.opensAt || c.createdAt)}</span>
          <span><strong>Closes:</strong> ${formatDate(c.closesAt)}</span>
          ${c.responseCount != null ? `<span><strong>Responses:</strong> ${c.responseCount}</span>` : ''}
        </div>
        <div class="consult-detail__description">${c.description || ''}</div>
        ${c.documentUrl ? `<div class="consult-detail__doc"><a href="${c.documentUrl}" target="_blank" rel="noopener">View supporting document</a></div>` : ''}
        ${c.decisionSummary ? `<div class="consult-detail__decision"><h3>Decision summary</h3><p>${c.decisionSummary}</p></div>` : ''}
        ${responseFormHTML}
      </div>
    `;

    // Attach form handler
    const form = document.getElementById('consult-respond-form');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const msgEl = document.getElementById('consult-respond-msg');
        const submitBtn = form.querySelector('.consult-submit-btn');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting...';
        msgEl.hidden = true;

        const body = {
          organisationName: form.organisationName.value.trim(),
          sector: form.sector.value,
          responseText: form.responseText.value.trim(),
          isConfidential: form.isConfidential.checked,
        };

        try {
          const r = await fetch(`${API}/api/consultations/${id}/respond`, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
          });

          if (!r.ok) {
            const errData = await r.json().catch(() => ({}));
            throw new Error(errData.message || 'Failed to submit response');
          }

          msgEl.textContent = 'Your response has been submitted successfully.';
          msgEl.className = 'consult-respond-msg consult-respond-msg--success';
          msgEl.hidden = false;
          form.reset();
        } catch (err) {
          msgEl.textContent = err.message || 'Error submitting response. Please try again.';
          msgEl.className = 'consult-respond-msg consult-respond-msg--error';
          msgEl.hidden = false;
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Submit response';
        }
      });
    }
  } catch (err) {
    $detailContent.innerHTML = '<p class="consult-error">Error loading consultation details. Please try again later.</p>';
    console.error(err);
  }
}

function showList() {
  $detailView.hidden = true;
  $listView.hidden = false;
  const url = new URL(window.location);
  url.searchParams.delete('id');
  history.pushState({}, '', url);
}

/* ── Init ── */
function init() {
  injectYear();

  // Check for ?id= param
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  if (id) {
    showDetail(id);
  } else {
    fetchConsultations();
  }

  // Filters
  $sectorFilter.addEventListener('change', () => { currentPage = 1; fetchConsultations(); });
  $statusFilter.addEventListener('change', () => { currentPage = 1; fetchConsultations(); });

  // Back button
  $backBtn.addEventListener('click', () => { showList(); fetchConsultations(); });

  // Handle browser back/forward
  window.addEventListener('popstate', () => {
    const p = new URLSearchParams(window.location.search);
    const detailId = p.get('id');
    if (detailId) {
      showDetail(detailId);
    } else {
      showList();
      fetchConsultations();
    }
  });
}

init();
