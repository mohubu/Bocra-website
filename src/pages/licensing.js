import '@carbon/styles/css/styles.min.css';
// Shell + page CSS: see <link> tags in ict-licensing-frameworks.html
import { mountCarbonIcons } from './carbon-icons.jsx';
import './mega-menu.js';
import { mountLicensingFaq } from './faq-licensing.js';

const DOCS_BASE = 'https://www.bocra.org.bw/sites/default/files/documents';

/**
 * Mirrors public documents on the legacy ICT Licensing Framework page.
 * `published` is ISO YYYY-MM-DD when known (e.g. from filenames); otherwise null — confirm on BOCRA when migrating.
 */
const DOCUMENTS = [
  {
    name: 'Application Requirements for Campus Radio Licensing',
    group: 'Application Forms',
    file: 'APPLICATION%20REQUIREMENTS%20FOR%20CAMPUS%20RADIO%20LICENSING.pdf',
    published: '2021-04-12',
  },
  {
    name: 'Campus Radio Licensing Framework',
    group: 'Licensing',
    file: 'Campus%20Radio%20Licensing%20Framework.pdf',
    published: '2020-08-03',
  },
  {
    name: 'Postal Service Operators Offering Interconnection',
    group: 'Policies',
    file: 'RIOs%5FFinal%5FPublic%5FNotice.pdf',
    published: '2019-02-18',
  },
  {
    name: 'Broadcasting Provisional Licence Application Requirements',
    group: 'Application Forms',
    file: 'BROADCASTING%20PROVISIONAL%20LICENCE%20APPLICATION%20REQUIREMENTS.pdf',
    published: '2022-11-30',
  },
  {
    name: 'SAP Provisional Licence Application Requirements',
    group: 'Application Forms',
    file: 'SAP%20PROVISIONAL%20LICENCE%20APPLICATION%20REQUIREMENTS.pdf',
    published: '2022-11-30',
  },
  {
    name: 'NFP Provisional Licence Application Requirements',
    group: 'Application Forms',
    file: 'NFP%20PROVISIONAL%20LICENCE%20APPLICATION%20REQUIREMENTS.pdf',
    published: '2022-11-30',
  },
  {
    name: 'CPO Provisional Licence Application Requirements',
    group: 'Application Forms',
    file: 'CPO%20PROVISIONAL%20LICENCE%20APPLICATION%20REQUIREMENTS.pdf',
    published: '2022-11-30',
  },
  {
    name: 'Approved Products and Services',
    group: 'General Publications',
    file: 'Products%20and%20Services-September%202016%5F0.pdf',
    published: '2016-09-01',
  },
  {
    name: 'Licensing Requirements',
    group: 'Licensing',
    file: 'ICT%5FLICENCE%20APPLICATION%20REQUIREMENTS%20AND%20FEES.pdf',
    published: '2023-01-17',
  },
  {
    name: 'List of Broadcasters',
    group: 'Licensing',
    file: 'LICENSED%5FOPERATORS.pdf',
    published: null,
  },
];

const GROUPS = ['All', ...new Set(DOCUMENTS.map((d) => d.group))].sort((a, b) => (a === 'All' ? -1 : b === 'All' ? 1 : a.localeCompare(b)));

function hrefFor(doc) {
  return `${DOCS_BASE}/${doc.file}`;
}

function decodeFileStem(file) {
  try {
    const base = decodeURIComponent(file).split('/').pop() || '';
    return base.replace(/\.[^.]+$/, '').replace(/_/g, ' ');
  } catch {
    return file;
  }
}

function docFormat(doc) {
  const m = decodeURIComponent(doc.file).match(/\.([a-z0-9]+)$/i);
  return (m ? m[1] : 'pdf').toLowerCase();
}

function parseISODate(iso) {
  if (!iso) return null;
  const d = new Date(`${iso}T12:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatPublicationCell(iso) {
  if (!iso) return '—';
  const d = parseISODate(iso);
  if (!d) return '—';
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(d);
}

function docSearchBlob(doc) {
  return `${doc.name} ${doc.group} ${decodeFileStem(doc.file)}`.toLowerCase();
}

function renderTable(rows) {
  const tbody = document.getElementById('doc-tbody');
  if (!tbody) return;

  if (!rows.length) {
    tbody.innerHTML = `<tr class="bocra-empty-row"><td colspan="3">No documents match your filters.</td></tr>`;
    return;
  }

  tbody.innerHTML = rows
    .map(
      (doc) => `
    <tr>
      <td>
        <div>${doc.name}</div>
        <div class="bocra-doc-meta">${doc.group}</div>
      </td>
      <td class="bocra-doc-table__date">${formatPublicationCell(doc.published)}</td>
      <td>
        <a class="bocra-doc-link" href="${hrefFor(doc)}" target="_blank" rel="noopener noreferrer">
          Download
          <span class="bocra-carbon-icon-slot" data-carbon-icon="DocumentDownload" data-carbon-size="16" aria-hidden="true"></span>
        </a>
      </td>
    </tr>`
    )
    .join('');
  mountCarbonIcons(tbody);
}

function sortRows(rows, sortKey) {
  const out = [...rows];
  if (sortKey === 'title-asc') {
    out.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
  } else if (sortKey === 'title-desc') {
    out.sort((a, b) => b.name.localeCompare(a.name, undefined, { sensitivity: 'base' }));
  } else if (sortKey === 'oldest') {
    out.sort((a, b) => {
      const da = parseISODate(a.published);
      const db = parseISODate(b.published);
      if (!da && !db) return 0;
      if (!da) return 1;
      if (!db) return -1;
      return da - db;
    });
  } else {
    /* recent */
    out.sort((a, b) => {
      const da = parseISODate(a.published);
      const db = parseISODate(b.published);
      if (!da && !db) return 0;
      if (!da) return 1;
      if (!db) return -1;
      return db - da;
    });
  }
  return out;
}

function applyFilters() {
  const group = document.getElementById('doc-group')?.value || 'All';
  const q = (document.getElementById('doc-keyword')?.value || '').trim().toLowerCase();
  const dateFromVal = document.getElementById('doc-date-from')?.value || '';
  const dateToVal = document.getElementById('doc-date-to')?.value || '';
  const sortKey = document.getElementById('doc-sort')?.value || 'recent';
  const formatFilter = document.getElementById('doc-format')?.value || 'all';
  const includeUndated = document.getElementById('doc-include-undated')?.checked ?? true;

  let fromStart = null;
  let toEnd = null;
  if (dateFromVal) {
    const d = parseISODate(dateFromVal);
    if (d) {
      fromStart = new Date(d);
      fromStart.setHours(0, 0, 0, 0);
    }
  }
  if (dateToVal) {
    const d = parseISODate(dateToVal);
    if (d) {
      toEnd = new Date(d);
      toEnd.setHours(23, 59, 59, 999);
    }
  }
  const rangeActive = Boolean(fromStart || toEnd);

  let rows = DOCUMENTS.filter((d) => {
    if (group !== 'All' && d.group !== group) return false;

    if (q && !docSearchBlob(d).includes(q)) return false;

    if (formatFilter !== 'all' && docFormat(d) !== formatFilter) return false;

    if (rangeActive) {
      const pub = parseISODate(d.published);
      if (!pub) return includeUndated;
      if (fromStart && pub < fromStart) return false;
      if (toEnd && pub > toEnd) return false;
    }

    return true;
  });

  rows = sortRows(rows, sortKey);

  const countEl = document.getElementById('doc-count');
  if (countEl) countEl.textContent = `${rows.length} document${rows.length === 1 ? '' : 's'}`;

  renderTable(rows);
}

function resetFilters() {
  const group = document.getElementById('doc-group');
  const kw = document.getElementById('doc-keyword');
  const df = document.getElementById('doc-date-from');
  const dt = document.getElementById('doc-date-to');
  const sort = document.getElementById('doc-sort');
  const fmt = document.getElementById('doc-format');
  const undated = document.getElementById('doc-include-undated');

  if (group) group.value = 'All';
  if (kw) kw.value = '';
  if (df) df.value = '';
  if (dt) dt.value = '';
  if (sort) sort.value = 'recent';
  if (fmt) fmt.value = 'all';
  if (undated) undated.checked = true;
  applyFilters();
}

document.addEventListener('DOMContentLoaded', () => {
  const select = document.getElementById('doc-group');
  if (select) {
    select.innerHTML = GROUPS.map((g) => `<option value="${g}">${g}</option>`).join('');
  }
  applyFilters();
  mountLicensingFaq();
  mountCarbonIcons(document.body);
  document.querySelectorAll('[data-bocra-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  const filtersDetails = document.getElementById('doc-filters-details');
  const filtersLabel = filtersDetails?.querySelector('.bocra-doc-filters__label');

  function syncFiltersToggleLabel() {
    if (!filtersLabel || !filtersDetails) return;
    filtersLabel.textContent = filtersDetails.open ? 'Hide search and filters' : 'Show search and filters';
  }

  filtersDetails?.addEventListener('toggle', syncFiltersToggleLabel);

  function openFiltersFromHash() {
    const h = (window.location.hash || '').replace(/^#/, '');
    if (h === 'doc-keyword' || h === 'doc-filter-form') {
      if (filtersDetails) filtersDetails.open = true;
      syncFiltersToggleLabel();
      requestAnimationFrame(() => document.getElementById('doc-keyword')?.focus());
    }
  }
  openFiltersFromHash();
  window.addEventListener('hashchange', openFiltersFromHash);

  document.getElementById('doc-filter-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    applyFilters();
  });

  document.getElementById('doc-filter-reset')?.addEventListener('click', () => resetFilters());

  ['doc-group', 'doc-sort', 'doc-format'].forEach((id) => {
    document.getElementById(id)?.addEventListener('change', applyFilters);
  });

  document.getElementById('doc-keyword')?.addEventListener('input', applyFilters);

  ['doc-date-from', 'doc-date-to'].forEach((id) => {
    document.getElementById(id)?.addEventListener('change', applyFilters);
  });

  document.getElementById('doc-include-undated')?.addEventListener('change', applyFilters);
});
