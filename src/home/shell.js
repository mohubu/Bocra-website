import '@carbon/styles/css/styles.min.css';
// Page-specific styles are loaded via <link> in each HTML file so the browser can
// fetch CSS in parallel with JS (faster first paint than CSS-only-via-imports).
import { mountCarbonIcons } from './icons.jsx';
import './mega-menu.js';
import './newsfeed.js';

document.addEventListener('DOMContentLoaded', () => {
  mountCarbonIcons(document.body);
  document.querySelectorAll('[data-bocra-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
});
