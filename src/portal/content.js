import '@carbon/styles/css/styles.min.css';
import { requireAuth, setupSignOutButton } from '../lib/auth.js';
import { API } from '../lib/api.js';
import { formatDate, formatDateTime, injectYear } from '../lib/utils.js';

/* ── Constants ── */

const STATUS_LABELS = {
  draft: 'Draft',
  under_review: 'Under review',
  approved: 'Approved',
  published: 'Published',
  superseded: 'Superseded',
};

const STATUS_COLORS = {
  draft: '#6f6f6f',
  under_review: '#005d5d',
  approved: '#0043ce',
  published: '#198038',
  superseded: '#8d8d8d',
};

const SECTOR_LABELS = {
  telecoms: 'Telecoms',
  broadcasting: 'Broadcasting',
  postal: 'Postal',
  spectrum: 'Spectrum',
  internet: 'Internet',
  general: 'General',
};

const TYPE_LABELS = {
  regulation: 'Regulation',
  decision: 'Decision',
  consultation: 'Consultation',
  report: 'Report',
  guideline: 'Guideline',
  framework: 'Framework',
  notice: 'Notice',
  annual_report: 'Annual Report',
};

const LIMIT = 15;
let currentPage = 1;
let totalPages = 1;
let currentItem = null; // item being edited

/* ── DOM helpers ── */

const $ = (sel) => document.getElementById(sel);

function showAlert(containerId, message, type = 'success') {
  const el = $(containerId);
  if (!el) return;
  el.hidden = false;
  el.className = `cms-alert cms-alert--${type}`;
  el.textContent = message;
  el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function hideAlert(containerId) {
  const el = $(containerId);
  if (el) { el.hidden = true; el.textContent = ''; }
}

function statusBadgeHtml(status) {
  const color = STATUS_COLORS[status] || '#525252';
  const label = STATUS_LABELS[status] || status;
  return `<span class="cms-status-badge" style="background:${color}">${label}</span>`;
}

/* ── API calls ── */

async function loadItems() {
  const loading = $('cms-loading');
  const empty = $('cms-empty');
  const tableWrap = $('cms-table-wrap');
  const pagination = $('cms-pagination');

  loading.hidden = false;
  empty.hidden = true;
  tableWrap.hidden = true;
  pagination.hidden = true;
  hideAlert('cms-list-alert');

  const status = $('cms-status')?.value || 'all';
  const search = ($('cms-search')?.value || '').trim();

  const params = new URLSearchParams({ page: String(currentPage), limit: String(LIMIT) });
  if (status !== 'all') params.set('status', status);
  if (search) params.set('search', search);

  try {
    const res = await fetch(`${API}/api/content/items?${params}`, { credentials: 'include' });
    if (!res.ok) throw new Error(`Error ${res.status}`);
    const data = await res.json();

    loading.hidden = true;

    if (!data.items || data.items.length === 0) {
      empty.hidden = false;
      const emptyText = $('cms-empty-text');
      if (emptyText) {
        emptyText.textContent = (currentPage === 1 && !search && status === 'all')
          ? 'No content items yet. Create one to get started.'
          : 'No items match your filters.';
      }
      return;
    }

    totalPages = data.totalPages || 1;

    const tbody = $('cms-tbody');
    tbody.innerHTML = data.items.map((item) => `
      <tr>
        <td class="cms-td-title">${escapeHtml(item.title)}</td>
        <td>${SECTOR_LABELS[item.sector] || item.sector}</td>
        <td>${TYPE_LABELS[item.documentType] || item.documentType}</td>
        <td class="cms-td-version">v${item.version}</td>
        <td>${statusBadgeHtml(item.status)}</td>
        <td>${formatDate(item.updatedAt)}</td>
        <td><button type="button" class="cms-edit-link" data-item-id="${item.id}">Edit &rarr;</button></td>
      </tr>`).join('');

    // Attach edit handlers
    tbody.querySelectorAll('.cms-edit-link').forEach((btn) => {
      btn.addEventListener('click', () => openEditor(btn.dataset.itemId));
    });

    tableWrap.hidden = false;

    if (totalPages > 1) {
      pagination.hidden = false;
      $('cms-page-info').textContent = `Page ${currentPage} of ${totalPages}`;
      $('cms-prev').disabled = currentPage <= 1;
      $('cms-next').disabled = currentPage >= totalPages;
    }
  } catch (e) {
    loading.hidden = true;
    showAlert('cms-list-alert', `Failed to load items: ${e.message}`, 'error');
  }
}

async function loadItem(id) {
  const res = await fetch(`${API}/api/content/items/${id}`, { credentials: 'include' });
  if (!res.ok) throw new Error(`Error ${res.status}`);
  return res.json();
}

async function createItem(data) {
  const res = await fetch(`${API}/api/content/items`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Error ${res.status}`);
  }
  return res.json();
}

async function updateItem(id, data) {
  const res = await fetch(`${API}/api/content/items/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Error ${res.status}`);
  }
  return res.json();
}

async function submitItem(id) {
  const res = await fetch(`${API}/api/content/items/${id}/submit`, {
    method: 'PATCH',
    credentials: 'include',
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Error ${res.status}`);
  }
  return res.json();
}

async function approveItem(id) {
  const res = await fetch(`${API}/api/content/items/${id}/approve`, {
    method: 'PATCH',
    credentials: 'include',
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Error ${res.status}`);
  }
  return res.json();
}

async function publishItem(id) {
  const res = await fetch(`${API}/api/content/items/${id}/publish`, {
    method: 'PATCH',
    credentials: 'include',
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Error ${res.status}`);
  }
  return res.json();
}

async function reviseItem(id) {
  const res = await fetch(`${API}/api/content/items/${id}/revise`, {
    method: 'PATCH',
    credentials: 'include',
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Error ${res.status}`);
  }
  return res.json();
}

/* ── View toggling ── */

function showList() {
  $('cms-list-view').hidden = false;
  $('cms-editor-view').hidden = true;
  currentItem = null;
  loadItems();
}

function showEditor(item) {
  $('cms-list-view').hidden = true;
  $('cms-editor-view').hidden = false;
  hideAlert('cms-editor-alert');

  currentItem = item || null;
  const isNew = !currentItem;

  // Update breadcrumb & title
  $('cms-breadcrumb-current').textContent = isNew ? 'New item' : truncate(currentItem.title, 40);
  $('cms-editor-title').textContent = isNew ? 'New content item' : 'Edit content item';

  // Populate form
  $('cms-field-title').value = isNew ? '' : (currentItem.title || '');
  $('cms-field-sector').value = isNew ? '' : (currentItem.sector || '');
  $('cms-field-type').value = isNew ? '' : (currentItem.documentType || '');
  $('cms-field-body').value = isNew ? '' : (currentItem.body || '');

  // Form fields: only editable for drafts or new items
  const editable = isNew || currentItem.status === 'draft';
  $('cms-field-title').disabled = !editable;
  $('cms-field-sector').disabled = !editable;
  $('cms-field-type').disabled = !editable;
  $('cms-field-body').disabled = !editable;

  // Metadata
  const metaEl = $('cms-metadata');
  if (isNew) {
    metaEl.hidden = true;
  } else {
    metaEl.hidden = false;
    $('cms-meta-version').textContent = currentItem.version || '1';
    $('cms-meta-status-badge').innerHTML = statusBadgeHtml(currentItem.status);
    $('cms-meta-created').textContent = formatDateTime(currentItem.createdAt);
    $('cms-meta-updated').textContent = formatDateTime(currentItem.updatedAt);

    const pubWrap = $('cms-meta-published-wrap');
    if (currentItem.publishedAt) {
      pubWrap.hidden = false;
      $('cms-meta-published').textContent = formatDateTime(currentItem.publishedAt);
    } else {
      pubWrap.hidden = true;
    }
  }

  // Workflow buttons
  renderWorkflowButtons(isNew ? null : currentItem.status, currentItem?.id);

  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function openEditor(id) {
  try {
    const item = await loadItem(id);
    showEditor(item);
  } catch (e) {
    showAlert('cms-list-alert', `Failed to load item: ${e.message}`, 'error');
  }
}

/* ── Workflow buttons ── */

function renderWorkflowButtons(status, itemId) {
  const container = $('cms-workflow');
  container.innerHTML = '';

  // New item — only Save Draft
  if (!status) {
    container.innerHTML = `
      <button type="button" class="bocra-btn bocra-btn--primary" id="cms-action-save-draft">Save Draft</button>
    `;
    $('cms-action-save-draft').addEventListener('click', handleCreateDraft);
    return;
  }

  const buttons = [];

  if (status === 'draft') {
    buttons.push(`<button type="button" class="bocra-btn bocra-btn--primary" id="cms-action-save">Save Changes</button>`);
    buttons.push(`<button type="button" class="bocra-btn cms-btn--teal" id="cms-action-submit">Submit for Review</button>`);
  }

  if (status === 'under_review') {
    buttons.push(`<button type="button" class="bocra-btn cms-btn--blue" id="cms-action-approve">Approve</button>`);
  }

  if (status === 'approved') {
    buttons.push(`<button type="button" class="bocra-btn cms-btn--green" id="cms-action-publish">Publish</button>`);
  }

  if (status === 'published') {
    buttons.push(`<button type="button" class="bocra-btn bocra-btn--primary" id="cms-action-revise">Create New Revision</button>`);
  }

  container.innerHTML = buttons.join('');

  // Attach handlers
  $('cms-action-save')?.addEventListener('click', () => handleSave(itemId));
  $('cms-action-submit')?.addEventListener('click', () => handleSubmit(itemId));
  $('cms-action-approve')?.addEventListener('click', () => handleApprove(itemId));
  $('cms-action-publish')?.addEventListener('click', () => handlePublish(itemId));
  $('cms-action-revise')?.addEventListener('click', () => handleRevise(itemId));
}

/* ── Action handlers ── */

function getFormData() {
  return {
    title: $('cms-field-title').value.trim(),
    sector: $('cms-field-sector').value,
    documentType: $('cms-field-type').value,
    body: $('cms-field-body').value.trim(),
  };
}

function validateForm() {
  const data = getFormData();
  if (!data.title || !data.sector || !data.documentType || !data.body) {
    showAlert('cms-editor-alert', 'Please fill in all required fields.', 'error');
    return null;
  }
  return data;
}

async function handleCreateDraft() {
  const data = validateForm();
  if (!data) return;

  setWorkflowLoading(true);
  try {
    const item = await createItem(data);
    showAlert('cms-editor-alert', 'Draft created successfully.', 'success');
    // Reload the editor with the saved item
    const full = await loadItem(item.id || item._id);
    showEditor(full);
  } catch (e) {
    showAlert('cms-editor-alert', `Failed to create draft: ${e.message}`, 'error');
  } finally {
    setWorkflowLoading(false);
  }
}

async function handleSave(id) {
  const data = validateForm();
  if (!data) return;

  setWorkflowLoading(true);
  try {
    await updateItem(id, data);
    showAlert('cms-editor-alert', 'Changes saved successfully.', 'success');
    const full = await loadItem(id);
    showEditor(full);
  } catch (e) {
    showAlert('cms-editor-alert', `Failed to save: ${e.message}`, 'error');
  } finally {
    setWorkflowLoading(false);
  }
}

async function handleSubmit(id) {
  setWorkflowLoading(true);
  try {
    await submitItem(id);
    showAlert('cms-editor-alert', 'Item submitted for review.', 'success');
    const full = await loadItem(id);
    showEditor(full);
  } catch (e) {
    showAlert('cms-editor-alert', `Failed to submit: ${e.message}`, 'error');
  } finally {
    setWorkflowLoading(false);
  }
}

async function handleApprove(id) {
  setWorkflowLoading(true);
  try {
    await approveItem(id);
    showAlert('cms-editor-alert', 'Item approved.', 'success');
    const full = await loadItem(id);
    showEditor(full);
  } catch (e) {
    showAlert('cms-editor-alert', `Failed to approve: ${e.message}`, 'error');
  } finally {
    setWorkflowLoading(false);
  }
}

async function handlePublish(id) {
  setWorkflowLoading(true);
  try {
    await publishItem(id);
    showAlert('cms-editor-alert', 'Item published successfully.', 'success');
    const full = await loadItem(id);
    showEditor(full);
  } catch (e) {
    showAlert('cms-editor-alert', `Failed to publish: ${e.message}`, 'error');
  } finally {
    setWorkflowLoading(false);
  }
}

async function handleRevise(id) {
  setWorkflowLoading(true);
  try {
    const newDraft = await reviseItem(id);
    showAlert('cms-editor-alert', 'New revision created. You are now editing the draft.', 'success');
    // Load and open the new draft item
    const newId = newDraft.id || newDraft._id;
    const full = await loadItem(newId);
    showEditor(full);
  } catch (e) {
    showAlert('cms-editor-alert', `Failed to create revision: ${e.message}`, 'error');
  } finally {
    setWorkflowLoading(false);
  }
}

function setWorkflowLoading(loading) {
  const btns = $('cms-workflow')?.querySelectorAll('button') || [];
  btns.forEach((btn) => { btn.disabled = loading; });
}

/* ── Utilities ── */

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str || '';
  return div.innerHTML;
}

function truncate(str, max) {
  if (!str) return '';
  return str.length > max ? str.slice(0, max) + '...' : str;
}

/* ── Initialise ── */

document.addEventListener('DOMContentLoaded', async () => {
  injectYear();

  const user = await requireAuth();
  if (!user) return;

  setupSignOutButton('#btn-sign-out');

  // Role check — only staff and admin may access
  if (user.role === 'citizen' || user.role === 'licensee') {
    $('cms-list-view').hidden = true;
    $('cms-editor-view').hidden = true;
    $('cms-access-denied').hidden = false;
    return;
  }

  // Breadcrumb link back to list
  $('cms-breadcrumb-list')?.addEventListener('click', (e) => {
    e.preventDefault();
    showList();
  });

  // Back button
  $('cms-btn-back')?.addEventListener('click', () => showList());

  // Create button
  $('cms-btn-create')?.addEventListener('click', () => showEditor(null));

  // Filters
  $('cms-status')?.addEventListener('change', () => { currentPage = 1; loadItems(); });
  let searchTimeout;
  $('cms-search')?.addEventListener('input', () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => { currentPage = 1; loadItems(); }, 400);
  });

  // Pagination
  $('cms-prev')?.addEventListener('click', () => { if (currentPage > 1) { currentPage--; loadItems(); } });
  $('cms-next')?.addEventListener('click', () => { if (currentPage < totalPages) { currentPage++; loadItems(); } });

  // Initial load
  loadItems();
});
