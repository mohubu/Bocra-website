import { API } from '../lib/api.js';
import { formatDate, injectYear } from '../lib/utils.js';

/* ── Sector colour map ── */
const SECTOR_COLORS = {
  telecoms: '#0043ce',
  broadcasting: '#8a3ffc',
  postal: '#005d5d',
  spectrum: '#ff832b',
  internet: '#198038',
  general: '#525252',
};

/* ── DOM refs ── */
const $cards = document.getElementById('news-cards');
const $loading = document.getElementById('news-loading');
const $empty = document.getElementById('news-empty');
const $pagination = document.getElementById('news-pagination');
const $sectorFilter = document.getElementById('filter-sector');
const $searchInput = document.getElementById('filter-search');
const $listView = document.getElementById('news-list-view');
const $detailView = document.getElementById('news-detail-view');
const $detailContent = document.getElementById('news-detail-content');
const $backBtn = document.getElementById('news-back-btn');

let currentPage = 1;
const PAGE_SIZE = 12;
let searchTimeout = null;

/* ── Helpers ── */
function badge(text, color) {
  return `<span class="news-badge" style="background:${color};color:#fff">${text}</span>`;
}

function sectorBadge(sector) {
  const s = (sector || 'general').toLowerCase();
  return badge(s.charAt(0).toUpperCase() + s.slice(1), SECTOR_COLORS[s] || '#525252');
}

function typeBadge(docType) {
  if (!docType) return '';
  return `<span class="news-badge news-badge--type">${docType}</span>`;
}

/* ── Fetch list ── */
async function fetchItems() {
  $loading.hidden = false;
  $empty.hidden = true;
  $cards.innerHTML = '';
  $pagination.innerHTML = '';

  const params = new URLSearchParams({ page: currentPage, limit: PAGE_SIZE });
  const sector = $sectorFilter.value;
  const search = $searchInput.value.trim();
  if (sector) params.set('sector', sector);
  if (search) params.set('search', search);

  try {
    const res = await fetch(`${API}/api/content/public/items?${params}`);
    if (!res.ok) throw new Error('Failed to load news items');
    const data = await res.json();

    $loading.hidden = true;

    if (!data.items || data.items.length === 0) {
      $empty.hidden = false;
      return;
    }

    renderCards(data.items);
    renderPagination(data.page, data.totalPages);
  } catch (err) {
    $loading.hidden = true;
    $empty.hidden = false;
    console.error(err);
  }
}

/* ── Render cards ── */
function renderCards(items) {
  $cards.innerHTML = items.map(item => `
    <article class="news-card" data-id="${item.id}" tabindex="0" role="listitem" aria-label="View: ${item.title}">
      <div class="news-card__badges">
        ${sectorBadge(item.sector)}
        ${typeBadge(item.documentType)}
      </div>
      <h3 class="news-card__title">${item.title}</h3>
      <p class="news-card__date">${formatDate(item.publishedAt || item.updatedAt)}</p>
    </article>
  `).join('');

  $cards.querySelectorAll('.news-card').forEach(card => {
    card.addEventListener('click', () => showDetail(card.dataset.id));
    card.addEventListener('keydown', e => { if (e.key === 'Enter') showDetail(card.dataset.id); });
  });
}

/* ── Pagination ── */
function renderPagination(page, totalPages) {
  if (totalPages <= 1) return;
  let html = '';
  if (page > 1) {
    html += `<button class="news-page-btn" data-page="${page - 1}">Previous</button>`;
  }
  html += `<span class="news-page-info">Page ${page} of ${totalPages}</span>`;
  if (page < totalPages) {
    html += `<button class="news-page-btn" data-page="${page + 1}">Next</button>`;
  }

  $pagination.innerHTML = html;
  $pagination.querySelectorAll('.news-page-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      currentPage = Number(btn.dataset.page);
      fetchItems();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}

/* ── Detail view ── */
async function showDetail(id) {
  $listView.hidden = true;
  $detailView.hidden = false;
  $detailContent.innerHTML = '<p class="news-loading">Loading...</p>';
  window.scrollTo({ top: 0, behavior: 'smooth' });

  const url = new URL(window.location);
  url.searchParams.set('id', id);
  history.pushState({ view: 'detail', id }, '', url);

  try {
    const res = await fetch(`${API}/api/content/public/items/${id}`);
    if (!res.ok) throw new Error('Failed to load item');
    const item = await res.json();

    $detailContent.innerHTML = `
      <div class="news-detail">
        <div class="news-detail__badges">
          ${sectorBadge(item.sector)}
          ${typeBadge(item.documentType)}
        </div>
        <h2 class="news-detail__title">${item.title}</h2>
        <div class="news-detail__meta">
          <span>Published: ${formatDate(item.publishedAt || item.updatedAt)}</span>
          ${item.version ? `<span>Version ${item.version}</span>` : ''}
        </div>
        <div class="news-detail__body">${item.body || '<p>No content available.</p>'}</div>
      </div>
    `;
  } catch (err) {
    $detailContent.innerHTML = '<p class="news-error">Error loading content. Please try again later.</p>';
    console.error(err);
  }
}

function showList() {
  $detailView.hidden = true;
  $listView.hidden = false;
  const url = new URL(window.location);
  url.searchParams.delete('id');
  history.pushState({ view: 'list' }, '', url);
}

/* ── Debounced search ── */
function onSearchInput() {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    currentPage = 1;
    fetchItems();
  }, 400);
}

/* ── Init ── */
function init() {
  injectYear();

  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  if (id) {
    showDetail(id);
  } else {
    fetchItems();
  }

  $sectorFilter.addEventListener('change', () => { currentPage = 1; fetchItems(); });
  $searchInput.addEventListener('input', onSearchInput);

  $backBtn.addEventListener('click', () => { showList(); fetchItems(); });

  window.addEventListener('popstate', () => {
    const p = new URLSearchParams(window.location.search);
    const detailId = p.get('id');
    if (detailId) {
      showDetail(detailId);
    } else {
      showList();
      fetchItems();
    }
  });
}

init();
