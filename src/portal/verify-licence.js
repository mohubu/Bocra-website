import '@carbon/styles/css/styles.min.css';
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

function showError(msg) {
  const el = document.getElementById('verify-error');
  el.textContent = msg;
  el.hidden = false;
  document.getElementById('verify-result').hidden = true;
}

async function verifyLicence(ref) {
  if (!ref) return showError('Please enter a reference number.');

  document.getElementById('verify-error').hidden = true;
  document.getElementById('verify-result').hidden = true;

  try {
    const res = await fetch(`${API}/api/licences/verify/${encodeURIComponent(ref)}`);
    if (res.status === 404) return showError('No licence found with that reference number. Please check and try again.');
    if (!res.ok) throw new Error(`Server error (${res.status})`);

    const data = await res.json();

    document.getElementById('result-ref').textContent = data.referenceNumber;
    document.getElementById('result-company').textContent = data.companyName || '\u2014';
    document.getElementById('result-category').textContent = data.category || '\u2014';
    document.getElementById('result-licenceType').textContent = data.licenceType || '\u2014';
    document.getElementById('result-serviceArea').textContent = data.serviceArea || '\u2014';
    document.getElementById('result-validFrom').textContent = data.validFrom ? formatDate(data.validFrom) : '\u2014';
    document.getElementById('result-validTo').textContent = data.validTo ? formatDate(data.validTo) : '\u2014';

    const statusEl = document.getElementById('result-status');
    statusEl.textContent = STATUS_LABELS[data.status] || data.status;
    statusEl.style.background = STATUS_COLORS[data.status] || '#525252';

    document.getElementById('verify-result').hidden = false;
  } catch (e) {
    showError(e.message);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  injectYear();
  document.body.classList.add('bocra-authed');

  // Check URL param
  const params = new URLSearchParams(window.location.search);
  const refParam = params.get('ref');
  if (refParam) {
    document.getElementById('refInput').value = refParam;
    verifyLicence(refParam);
  }

  document.getElementById('btn-verify')?.addEventListener('click', () => {
    verifyLicence((document.getElementById('refInput')?.value || '').trim());
  });

  document.getElementById('refInput')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      verifyLicence((document.getElementById('refInput')?.value || '').trim());
    }
  });
});
