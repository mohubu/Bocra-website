import '@carbon/styles/css/styles.min.css';
import { requireAuth, setupSignOutButton } from '../lib/auth.js';
import { API } from '../lib/api.js';
import { injectYear } from '../lib/utils.js';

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

let currentStep = 1;

function showStep(n) {
  currentStep = n;
  for (let i = 1; i <= 2; i++) {
    const fs = document.getElementById(`step-${i}`);
    const dot = document.querySelector(`.sp-step[data-step="${i}"]`);
    if (fs) fs.hidden = i !== n;
    if (dot) {
      dot.classList.toggle('sp-step--active', i === n);
      dot.classList.toggle('sp-step--done', i < n);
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
  document.getElementById('review-licenceType').textContent = labelFor('licenceType');
  document.getElementById('review-frequencyBand').textContent = val('frequencyBand') || '(none)';
  document.getElementById('review-bandwidth').textContent = val('bandwidth') || '(none)';
  document.getElementById('review-powerLevel').textContent = val('powerLevel') || '(none)';
  document.getElementById('review-callSign').textContent = val('callSign') || '(none)';
}

async function submitApplication() {
  const btn = document.getElementById('btn-submit');
  btn.disabled = true;
  btn.textContent = 'Submitting...';
  hideAlerts();

  try {
    const res = await fetch(`${API}/api/spectrum`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        licenceType: val('licenceType'),
        frequencyBand: val('frequencyBand') || undefined,
        bandwidth: val('bandwidth') || undefined,
        powerLevel: val('powerLevel') || undefined,
        callSign: val('callSign') || undefined,
      }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `Server error (${res.status})`);
    }

    const data = await res.json();
    const ref = data.referenceNumber || data.spectrumAssignment?.referenceNumber || '';

    const successEl = document.getElementById('form-success');
    successEl.innerHTML = `
      <strong>Spectrum assignment application submitted successfully!</strong><br/>
      Your reference number is <strong>${ref}</strong>. Save this — you can use it to
      <a href="/portal/my-spectrum.html">track your application status</a>.
    `;
    successEl.hidden = false;
    document.getElementById('form-error').hidden = true;
    document.getElementById('sp-form').hidden = true;
    document.querySelector('.sp-steps').hidden = true;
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
    if (!val('licenceType')) return showError('Please select a licence type.');
    populateReview();
    showStep(2);
  });

  document.getElementById('btn-back-2')?.addEventListener('click', () => { hideAlerts(); showStep(1); });

  document.getElementById('sp-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    submitApplication();
  });
});
