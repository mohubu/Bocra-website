import '@carbon/styles/css/styles.min.css';
import { requireAuth, setupSignOutButton } from '../lib/auth.js';
import { API } from '../lib/api.js';
import { injectYear } from '../lib/utils.js';

let currentStep = 1;

function showStep(n) {
  currentStep = n;
  for (let i = 1; i <= 3; i++) {
    const fs = document.getElementById(`step-${i}`);
    const dot = document.querySelector(`.complaint-step[data-step="${i}"]`);
    if (fs) fs.hidden = i !== n;
    if (dot) {
      dot.classList.toggle('complaint-step--active', i === n);
      dot.classList.toggle('complaint-step--done', i < n);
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

function labelFor(selectId) {
  const sel = document.getElementById(selectId);
  return sel?.options[sel.selectedIndex]?.text || '';
}

function populateReview() {
  document.getElementById('review-category').textContent = labelFor('category');
  document.getElementById('review-licenceType').textContent = val('licenceType');
  document.getElementById('review-companyName').textContent = val('companyName');
  document.getElementById('review-companyRegNumber').textContent = val('companyRegNumber');
  document.getElementById('review-serviceArea').textContent = val('serviceArea');
  document.getElementById('review-technicalDetails').textContent = val('technicalDetails');
  document.getElementById('review-businessPlan').textContent = val('businessPlan');
}

async function submitApplication() {
  const btn = document.getElementById('btn-submit');
  btn.disabled = true;
  btn.textContent = 'Submitting...';
  hideAlerts();

  try {
    const res = await fetch(`${API}/api/licences`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        category: val('category'),
        licenceType: val('licenceType'),
        companyName: val('companyName'),
        companyRegNumber: val('companyRegNumber'),
        serviceArea: val('serviceArea'),
        technicalDetails: val('technicalDetails'),
        businessPlan: val('businessPlan'),
      }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `Server error (${res.status})`);
    }

    const data = await res.json();
    const ref = data.referenceNumber || data.licence?.referenceNumber || '';

    const successEl = document.getElementById('form-success');
    successEl.innerHTML = `
      <strong>Application submitted successfully!</strong><br/>
      Your reference number is <strong>${ref}</strong>. Save this — you can use it to
      <a href="/portal/my-licences.html">view your licence applications</a>.
    `;
    successEl.hidden = false;
    document.getElementById('form-error').hidden = true;
    document.getElementById('licence-form').hidden = true;
    document.querySelector('.complaint-steps').hidden = true;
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
    if (!val('category')) return showError('Please select a licence category.');
    if (!val('licenceType')) return showError('Please enter a licence type.');
    if (!val('companyName')) return showError('Please enter a company name.');
    if (!val('companyRegNumber')) return showError('Please enter a company registration number.');
    showStep(2);
  });

  document.getElementById('btn-next-2')?.addEventListener('click', () => {
    hideAlerts();
    if (!val('serviceArea')) return showError('Please enter a service area.');
    if (!val('technicalDetails')) return showError('Please provide technical details.');
    if (!val('businessPlan')) return showError('Please provide a business plan summary.');
    populateReview();
    showStep(3);
  });

  document.getElementById('btn-back-2')?.addEventListener('click', () => { hideAlerts(); showStep(1); });
  document.getElementById('btn-back-3')?.addEventListener('click', () => { hideAlerts(); showStep(2); });

  document.getElementById('licence-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    submitApplication();
  });
});
