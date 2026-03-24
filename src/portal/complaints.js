import '@carbon/styles/css/styles.min.css';

const API = 'http://localhost:3000';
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
  document.getElementById('review-provider').textContent = labelFor('serviceProvider');
  document.getElementById('review-type').textContent = labelFor('serviceType');
  document.getElementById('review-subject').textContent = val('subject');
  document.getElementById('review-description').textContent = val('description');
  document.getElementById('review-relief').textContent = val('reliefSought') || '(none)';
}

async function checkAuth() {
  try {
    const res = await fetch(`${API}/api/auth/get-session`, { credentials: 'include' });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.user || null;
  } catch {
    return null;
  }
}

async function submitComplaint() {
  const btn = document.getElementById('btn-submit');
  btn.disabled = true;
  btn.textContent = 'Submitting...';
  hideAlerts();

  try {
    const res = await fetch(`${API}/api/complaints`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        serviceProvider: val('serviceProvider'),
        serviceType: val('serviceType'),
        subject: val('subject'),
        description: val('description'),
        reliefSought: val('reliefSought') || undefined,
      }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `Server error (${res.status})`);
    }

    const data = await res.json();
    const ref = data.referenceNumber || data.complaint?.referenceNumber || '';

    // Show success
    const successEl = document.getElementById('form-success');
    successEl.innerHTML = `
      <strong>Complaint submitted successfully!</strong><br/>
      Your reference number is <strong>${ref}</strong>. Save this — you can use it to
      <a href="./track-complaint.html?ref=${encodeURIComponent(ref)}">track your complaint status</a>.
    `;
    successEl.hidden = false;
    document.getElementById('form-error').hidden = true;
    document.getElementById('complaint-form').hidden = true;
    document.querySelector('.complaint-steps').hidden = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (e) {
    showError(e.message);
    btn.disabled = false;
    btn.textContent = 'Submit complaint →';
  }
}

function setupSignOut() {
  const btn = document.getElementById('btn-sign-out');
  if (!btn) return;
  btn.addEventListener('click', async () => {
    try { await fetch(`${API}/api/auth/sign-out`, { method: 'POST', credentials: 'include' }); } catch {}
    sessionStorage.removeItem('bocra_dashboard_session');
    window.location.href = './signin.html';
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  // Auth check
  const user = await checkAuth();
  if (!user) {
    window.location.href = `./signin.html?next=complaints.html`;
    return;
  }

  // Footer year
  document.querySelectorAll('[data-bocra-year]').forEach(el => { el.textContent = String(new Date().getFullYear()); });

  setupSignOut();
  showStep(1);

  // Step 1 → 2
  document.getElementById('btn-next-1')?.addEventListener('click', () => {
    hideAlerts();
    if (!val('serviceProvider')) return showError('Please select a service provider.');
    if (!val('serviceType')) return showError('Please select a service type.');
    showStep(2);
  });

  // Step 2 → 3
  document.getElementById('btn-next-2')?.addEventListener('click', () => {
    hideAlerts();
    if (!val('subject')) return showError('Please enter a subject for your complaint.');
    if (!val('description')) return showError('Please describe your complaint.');
    populateReview();
    showStep(3);
  });

  // Back buttons
  document.getElementById('btn-back-2')?.addEventListener('click', () => { hideAlerts(); showStep(1); });
  document.getElementById('btn-back-3')?.addEventListener('click', () => { hideAlerts(); showStep(2); });

  // Submit
  document.getElementById('complaint-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    submitComplaint();
  });
});
