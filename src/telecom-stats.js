/**
 * Home — telecom statistics tabs + charts (Chart.js ESM).
 * Carbon-style layout (Plex, grid); series colours match operator conventions (Mascom yellow, Orange orange, BTC green, Botswana Post red).
 * Illustrative network comparisons; authoritative figures: https://www.bocra.org.bw/telecoms-statistics
 */
import { Chart, registerables } from 'https://cdn.jsdelivr.net/npm/chart.js@4.4.4/+esm';

Chart.register(...registerables);

/** Series colours: Total = aggregate (blue); operators match BOCRA-style chart conventions. */
const NETWORK_COLORS = {
  total: '#0f62fe',
  mascom: '#f1c21b',
  orange: '#ff832b',
  btc: '#198038',
  botswanaPost: '#da1e28',
};

/** @param {HTMLElement | null} scope */
function getCarbonChartTheme(scope) {
  const el = scope || document.documentElement;
  const s = getComputedStyle(el);
  return {
    grid: s.getPropertyValue('--bocra-chart-grid').trim() || 'rgba(22, 22, 22, 0.08)',
    textSecondary: s.getPropertyValue('--bocra-chart-text-secondary').trim() || '#525252',
    fontFamily: s.getPropertyValue('--bocra-chart-font').trim() || "'IBM Plex Sans', Helvetica Neue, Arial, sans-serif",
  };
}

/** Annual March snapshots (illustrative — replace from published BOCRA tables). */
const PERIODS_MAR = ['Mar-17', 'Mar-18', 'Mar-19', 'Mar-20', 'Mar-21', 'Mar-22', 'Mar-23', 'Mar-24'];

/**
 * @typedef {{ label: string; color: string; data: number[] }} NetworkSeries
 * @typedef {{ periodLabels: string[]; networks: NetworkSeries[]; formatY: (v: number) => string }} TabDataset
 */

/** @type {TabDataset[]} */
const DATASETS = [
  {
    periodLabels: PERIODS_MAR,
    formatY: (v) => `${v.toFixed(2)}m`,
    networks: [
      { label: 'Total', color: NETWORK_COLORS.total, data: [2.72, 2.78, 2.85, 2.92, 2.98, 3.05, 3.12, 3.18] },
      { label: 'Mascom', color: NETWORK_COLORS.mascom, data: [0.98, 1.0, 1.02, 1.05, 1.08, 1.1, 1.12, 1.14] },
      { label: 'Orange', color: NETWORK_COLORS.orange, data: [0.9, 0.92, 0.95, 0.96, 0.98, 1.0, 1.02, 1.04] },
      { label: 'BTC', color: NETWORK_COLORS.btc, data: [0.45, 0.46, 0.47, 0.48, 0.49, 0.5, 0.51, 0.52] },
      { label: 'Botswana Post', color: NETWORK_COLORS.botswanaPost, data: [0.08, 0.08, 0.09, 0.09, 0.1, 0.1, 0.11, 0.11] },
    ],
  },
  {
    periodLabels: PERIODS_MAR,
    formatY: (v) => `${v.toFixed(2)}m`,
    networks: [
      { label: 'Total', color: NETWORK_COLORS.total, data: [1.85, 1.92, 1.98, 2.05, 2.12, 2.18, 2.25, 2.32] },
      { label: 'Mascom', color: NETWORK_COLORS.mascom, data: [0.62, 0.65, 0.68, 0.7, 0.73, 0.76, 0.78, 0.8] },
      { label: 'Orange', color: NETWORK_COLORS.orange, data: [0.58, 0.6, 0.62, 0.65, 0.67, 0.69, 0.72, 0.74] },
      { label: 'BTC', color: NETWORK_COLORS.btc, data: [0.45, 0.46, 0.47, 0.48, 0.49, 0.5, 0.51, 0.52] },
      { label: 'Botswana Post', color: NETWORK_COLORS.botswanaPost, data: [0.06, 0.06, 0.06, 0.07, 0.07, 0.07, 0.08, 0.08] },
    ],
  },
  {
    periodLabels: PERIODS_MAR,
    formatY: (v) => `${Math.round(v)}k`,
    networks: [
      { label: 'Total', color: NETWORK_COLORS.total, data: [95, 102, 108, 115, 122, 128, 134, 140] },
      { label: 'Mascom', color: NETWORK_COLORS.mascom, data: [32, 35, 37, 40, 42, 44, 46, 48] },
      { label: 'Orange', color: NETWORK_COLORS.orange, data: [28, 30, 32, 34, 36, 38, 40, 42] },
      { label: 'BTC', color: NETWORK_COLORS.btc, data: [22, 24, 25, 27, 28, 30, 31, 32] },
      { label: 'Botswana Post', color: NETWORK_COLORS.botswanaPost, data: [6, 6, 6, 7, 6, 7, 6, 7] },
    ],
  },
  {
    periodLabels: PERIODS_MAR,
    formatY: (v) => `${Math.round(v)}k`,
    networks: [
      { label: 'Total', color: NETWORK_COLORS.total, data: [820, 950, 1100, 1280, 1450, 1720, 1980, 2100] },
      { label: 'Mascom', color: NETWORK_COLORS.mascom, data: [280, 320, 360, 420, 480, 560, 640, 680] },
      { label: 'Orange', color: NETWORK_COLORS.orange, data: [320, 380, 440, 510, 580, 680, 780, 820] },
      { label: 'BTC', color: NETWORK_COLORS.btc, data: [120, 130, 150, 180, 210, 250, 290, 310] },
      { label: 'Botswana Post', color: NETWORK_COLORS.botswanaPost, data: [45, 45, 50, 55, 60, 70, 75, 80] },
    ],
  },
];

/** @param {'line' | 'bar'} chartType */
function buildChart(canvas, index, chartType) {
  const ds = DATASETS[index];
  const { periodLabels, networks, formatY } = ds;
  const theme = getCarbonChartTheme(canvas.closest('.bocra-telecom-stats'));

  const lineDatasets = networks.map((n) => ({
    label: n.label,
    data: n.data,
    borderColor: n.color,
    backgroundColor: n.color,
    borderWidth: 1.5,
    tension: 0.2,
    fill: false,
    pointRadius: 3,
    pointHoverRadius: 5,
    pointBackgroundColor: '#fff',
    pointBorderColor: n.color,
    pointBorderWidth: 2,
  }));

  const barDatasets = networks.map((n) => ({
    label: n.label,
    data: n.data,
    backgroundColor: `${n.color}CC`,
    borderColor: n.color,
    borderWidth: 1,
    borderRadius: 4,
    borderSkipped: false,
  }));

  return new Chart(canvas, {
    type: chartType,
    data: {
      labels: periodLabels,
      datasets: chartType === 'line' ? lineDatasets : barDatasets,
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      font: {
        family: theme.fontFamily,
        size: 12,
      },
      interaction: { intersect: false, mode: 'index' },
      layout: {
        padding: { bottom: 4 },
      },
      plugins: {
        legend: {
          display: true,
          position: 'bottom',
          labels: {
            boxWidth: 10,
            boxHeight: 10,
            padding: 8,
            font: { family: theme.fontFamily, size: 12, weight: 400 },
            color: theme.textSecondary,
          },
        },
        tooltip: {
          backgroundColor: 'rgba(22, 22, 22, 0.92)',
          titleFont: { family: theme.fontFamily, size: 12 },
          bodyFont: { family: theme.fontFamily, size: 13 },
        },
      },
      datasets: {
        bar: {
          maxBarThickness: 14,
        },
      },
      scales: {
        x: {
          grid: { color: theme.grid },
          ticks: {
            color: theme.textSecondary,
            font: { family: theme.fontFamily, size: 12 },
            maxRotation: 45,
            minRotation: 0,
          },
        },
        y: {
          beginAtZero: chartType === 'bar',
          grid: { color: theme.grid },
          ticks: {
            color: theme.textSecondary,
            font: { family: theme.fontFamily, size: 12 },
            callback: (v) => formatY(Number(v)),
          },
        },
      },
    },
  });
}

/** @param {Element} panel */
function getSelectedChartType(panel) {
  const sel = panel.querySelector('.bocra-telecom-stats__type-btn.is-selected');
  return sel?.getAttribute('data-chart-type') === 'bar' ? 'bar' : 'line';
}

function init() {
  const root = document.querySelector('.bocra-telecom-stats');
  if (!root) return;

  const tabs = root.querySelectorAll('.bocra-telecom-stats__tab-btn');
  const panels = root.querySelectorAll('.bocra-telecom-stats__panel');
  const canvases = root.querySelectorAll('.bocra-telecom-stats__chart-canvas');

  /** @type {(Chart | undefined)[]} */
  const charts = [];

  function showPanel(i) {
    tabs.forEach((t, j) => {
      t.setAttribute('aria-selected', j === i ? 'true' : 'false');
      t.tabIndex = j === i ? 0 : -1;
    });
    panels.forEach((p, j) => {
      p.classList.toggle('is-active', j === i);
      p.hidden = j !== i;
    });

    if (!charts[i]) {
      const chartType = getSelectedChartType(panels[i]);
      charts[i] = buildChart(canvases[i], i, chartType);
    } else {
      requestAnimationFrame(() => charts[i].resize());
    }
  }

  panels.forEach((panel, i) => {
    const typeGroup = panel.querySelector('.bocra-telecom-stats__chart-type');
    if (!typeGroup) return;
    const buttons = typeGroup.querySelectorAll('.bocra-telecom-stats__type-btn');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const typeAttr = btn.getAttribute('data-chart-type');
        if (typeAttr !== 'line' && typeAttr !== 'bar') return;
        const chartType = /** @type {'line' | 'bar'} */ (typeAttr);
        buttons.forEach((b) => {
          const selected = b === btn;
          b.classList.toggle('is-selected', selected);
          b.setAttribute('aria-pressed', selected ? 'true' : 'false');
        });
        if (charts[i]) {
          charts[i].destroy();
          charts[i] = undefined;
        }
        charts[i] = buildChart(canvases[i], i, chartType);
      });
    });
  });

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => showPanel(i));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        showPanel((i + 1) % tabs.length);
        tabs[(i + 1) % tabs.length].focus();
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        const n = (i - 1 + tabs.length) % tabs.length;
        showPanel(n);
        tabs[n].focus();
      }
    });
  });

  showPanel(0);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
