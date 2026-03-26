/**
 * Desktop filter-style tabs for the profile regulatory history timeline (IBM About pattern).
 * Mobile uses native <details>; this module only enhances the tablist.
 */
function initProfileHistoryTabs() {
  const root = document.querySelector('[data-bocra-history-tabs]');
  if (!root) return;

  const tablist = root.querySelector('[role="tablist"]');
  const tabs = [...root.querySelectorAll('.bocra-filter-tabs__tab[role="tab"]')];
  const panels = [...root.querySelectorAll('.bocra-filter-tabs__panel[role="tabpanel"]')];
  if (!tablist || tabs.length === 0 || panels.length === 0) return;

  function activate(index) {
    const i = Math.max(0, Math.min(index, tabs.length - 1));
    tabs.forEach((tab, j) => {
      const selected = j === i;
      tab.setAttribute('aria-selected', selected ? 'true' : 'false');
      tab.setAttribute('tabindex', selected ? '0' : '-1');
      tab.classList.toggle('bocra-filter-tabs__tab--active', selected);
    });
    panels.forEach((panel, j) => {
      const on = j === i;
      panel.classList.toggle('bocra-filter-tabs__panel--active', on);
      panel.hidden = !on;
    });
  }

  const initial = tabs.findIndex((t) => t.classList.contains('bocra-filter-tabs__tab--active'));
  activate(initial >= 0 ? initial : 0);

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(index));
    tab.addEventListener('keydown', (e) => {
      let next = index;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        next = (index + 1) % tabs.length;
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        next = (index - 1 + tabs.length) % tabs.length;
      } else if (e.key === 'Home') {
        e.preventDefault();
        next = 0;
      } else if (e.key === 'End') {
        e.preventDefault();
        next = tabs.length - 1;
      } else {
        return;
      }
      activate(next);
      tabs[next].focus();
    });
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initProfileHistoryTabs);
} else {
  initProfileHistoryTabs();
}
