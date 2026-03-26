import '@carbon/styles/css/styles.min.css';
import { requireAuth, setupSignOutButton } from '../lib/auth.js';
import { API } from '../lib/api.js';
import { injectYear } from '../lib/utils.js';

let currentStep = 1;

function showStep(n) {
  currentStep = n;
  for (let i = 1; i <= 2; i++) {
    const fs = document.getElementById(`step-${i}`);
    const dot = document.querySelector(`.ta-step[data-step="${i}"]`);
    if (fs) fs.hidden = i !== n;
    if (dot) {
      dot.classList.toggle('ta-step--active', i === n);
      dot.classList.toggle('ta-step--done', i < n);
    }
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showError(msg) {
  const el = document.getElementById('form-error');
  el.textContent = msg;
  el.hidden = false;
  document.getElementById('form-success').hidden = true;
}

function hideAlerts() {
  document.getElementById('form-error').hidden = true;
  document.getElementById('form-success').hidden = true;
}

function val(id) {
  return (document.getElementById(id)?.value || '').trim();
}

function populateReview() {
  document.getElementById('review-deviceName').textContent = val('deviceName');
  document.getElementById('review-modelNumber').textContent = val('modelNumber');
  document.getElementById('review-manufacturer').textContent = val('manufacturer');
  document.getElementById('review-countryOfOrigin').textContent = val('countryOfOrigin') || '(none)';
  document.getElementById('review-intendedUse').textContent = val('intendedUse') || '(none)';
}

async function submitApplication() {
  const btn = document.getElementById('btn-submit');
  btn.disabled = true;
  btn.textContent = 'Submitting...';
  hideAlerts();

  try {
    const res = await fetch(`${API}/api/type-approvals`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        deviceName: val('deviceName'),
        modelNumber: val('modelNumber'),
        manufacturer: val('manufacturer'),
        countryOfOrigin: val('countryOfOrigin') || undefined,
        intendedUse: val('intendedUse') || undefined,
      }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `Server error (${res.status})`);
    }

    const data = await res.json();
    const ref = data.referenceNumber || data.typeApproval?.referenceNumber || '';

    const successEl = document.getElementById('form-success');
    successEl.innerHTML = `
      <strong>Type approval application submitted successfully!</strong><br/>
      Your reference number is <strong>${ref}</strong>. Save this — you can use it to
      <a href="/portal/my-type-approvals.html">track your application status</a>.
    `;
    successEl.hidden = false;
    document.getElementById('form-error').hidden = true;
    document.getElementById('ta-form').hidden = true;
    document.querySelector('.ta-steps').hidden = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (e) {
    showError(e.message);
    btn.disabled = false;
    btn.textContent = 'Submit application \u2192';
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  injectYear();
  const user = await requireAuth();
  if (!user) return;

  setupSignOutButton();
  showStep(1);

  document.getElementById('btn-next-1')?.addEventListener('click', () => {
    hideAlerts();
    if (!val('deviceName')) return showError('Please enter a device name.');
    if (!val('modelNumber')) return showError('Please enter a model number.');
    if (!val('manufacturer')) return showError('Please enter a manufacturer.');
    populateReview();
    showStep(2);
  });

  document.getElementById('btn-back-2')?.addEventListener('click', () => { hideAlerts(); showStep(1); });

  document.getElementById('ta-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    submitApplication();
  });
});
