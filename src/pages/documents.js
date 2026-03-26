import { API } from '../lib/api.js';
import { formatDate, injectYear } from '../lib/utils.js';

/* ── Colour maps ── */
const SECTOR_COLORS = {
  telecoms: '#0043ce',
  broadcasting: '#8a3ffc',
  postal: '#005d5d',
  spectrum: '#ff832b',
  internet: '#198038',
  general: '#525252',
};

const TYPE_COLORS = {
  regulation: '#0043ce',
  decision: '#8a3ffc',
  consultation: '#198038',
  report: '#005d5d',
  guideline: '#ff832b',
  framework: '#a56eff',
  notice: '#da1e28',
  'annual report': '#525252',
};

/* ── DOM refs ── */
const $tbody = document.getElementById('docs-tbody');
const $tableWrap = document.getElementById('docs-table-wrap');
const $loading = document.getElementById('docs-loading');
const $empty = document.getElementById('docs-empty');
const $pagination = document.getElementById('docs-pagination');
const $sectorFilter = document.getElementById('filter-sector');
const $typeFilter = document.getElementById('filter-type');
const $searchInput = document.getElementById('filter-search');

let currentPage = 1;
const PAGE_SIZE = 15;
let searchTimeout = null;

/* ── Helpers ── */
function badge(text, color) {
  return `<span class="docs-badge" style="background:${color};color:#fff">${text}</span>`;
}

function sectorBadge(sector) {
  const s = (sector || 'general').toLowerCase();
  return badge(s.charAt(0).toUpperCase() + s.slice(1), SECTOR_COLORS[s] || '#525252');
}

function typeBadge(type) {
  const t = (type || '').toLowerCase();
  return badge(type || 'Document', TYPE_COLORS[t] || '#525252');
}

function truncate(text, len = 120) {
  if (!text) return '';
  return text.length > len ? text.slice(0, len) + '...' : text;
}

/* ── Fetch documents ── */
async function fetchDocuments() {
  $loading.hidden = false;
  $empty.hidden = true;
  $tableWrap.hidden = true;
  $pagination.innerHTML = '';
  $tbody.innerHTML = '';

  const params = new URLSearchParams({ page: currentPage, limit: PAGE_SIZE });
  const sector = $sectorFilter.value;
  const type = $typeFilter.value;
  const search = $searchInput.value.trim();
  if (sector) params.set('sector', sector);
  if (type) params.set('type', type);
  if (search) params.set('search', search);

  try {
    const res = await fetch(`${API}/api/documents?${params}`);
    if (!res.ok) throw new Error('Failed to load documents');
    const data = await res.json();

    $loading.hidden = true;

    if (!data.documents || data.documents.length === 0) {
      $empty.hidden = false;
      return;
    }

    $tableWrap.hidden = false;
    renderTable(data.documents);
    renderPagination(data.page, data.totalPages);
  } catch (err) {
    $loading.hidden = true;
    $empty.hidden = false;
    $empty.textContent = 'Error loading documents. Please try again later.';
    console.error(err);
  }
}

/* ── Render table rows ── */
function renderTable(documents) {
  $tbody.innerHTML = documents.map(doc => `
    <tr>
      <td class="docs-table__title">
        ${doc.fileUrl
          ? `<a href="${doc.fileUrl}" target="_blank" rel="noopener">${doc.title}</a>`
          : doc.title
        }
      </td>
      <td>${sectorBadge(doc.sector)}</td>
      <td>${typeBadge(doc.type)}</td>
      <td class="docs-table__summary">${truncate(doc.summary)}</td>
      <td class="docs-table__date">${formatDate(doc.publishedAt || doc.createdAt)}</td>
    </tr>
  `).join('');
}

/* ── Pagination ── */
function renderPagination(page, totalPages) {
  if (totalPages <= 1) return;
  let html = '';
  if (page > 1) html += `<button class="docs-page-btn" data-page="${page - 1}">Previous</button>`;
  for (let i = 1; i <= totalPages; i++) {
    html += `<button class="docs-page-btn${i === page ? ' docs-page-btn--active' : ''}" data-page="${i}">${i}</button>`;
  }
  if (page < totalPages) html += `<button class="docs-page-btn" data-page="${page + 1}">Next</button>`;

  $pagination.innerHTML = html;
  $pagination.querySelectorAll('.docs-page-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      currentPage = Number(btn.dataset.page);
      fetchDocuments();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}

/* ── Init ── */
function init() {
  injectYear();
  fetchDocuments();

  $sectorFilter.addEventListener('change', () => { currentPage = 1; fetchDocuments(); });
  $typeFilter.addEventListener('change', () => { currentPage = 1; fetchDocuments(); });

  // Debounced search
  $searchInput.addEventListener('input', () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      currentPage = 1;
      fetchDocuments();
    }, 400);
  });
}

init();
