import { mountCarbonIcons } from './icons.jsx';

const ARROW =
  '<span class="bocra-carbon-icon-slot" data-carbon-icon="ArrowRight" data-carbon-size="16" aria-hidden="true"></span>';
const MOBILE_CHEVRON =
  '<span class="bocra-carbon-icon-slot bocra-mobile-accordion-chevron" data-carbon-icon="ChevronDown" data-carbon-size="16" aria-hidden="true"></span>';

function linkLabel(link) {
  return typeof link === 'string' ? link : link.text;
}

function linkHref(link) {
  return typeof link === 'string' ? null : link.href ?? null;
}

function renderMegaMenuLink(link) {
  const label = linkLabel(link);
  const href = linkHref(link);
  if (href) {
    return `<a href="${href}" class="cds--mega-menu__link">
          ${label}
          ${ARROW}
        </a>`;
  }
  return `<button type="button" class="cds--mega-menu__link">
          ${label}
          ${ARROW}
        </button>`;
}

function sectionPrimaryHref(section) {
  const first = section.links?.[0];
  if (!first) return null;
  return linkHref(first);
}

function renderFlatMenuRows(sections) {
  return sections
    .map((s) => {
      const href = sectionPrimaryHref(s);
      if (!href) return '';
      return `<a href="${href}" class="bocra-mega-menu__flat-link">
    <span class="bocra-mega-menu__flat-link__body">
      <span class="bocra-mega-menu__flat-link__title">${s.label}</span>
      <span class="bocra-mega-menu__flat-link__desc">${s.desc}</span>
    </span>
    ${ARROW}
  </a>`;
    })
    .join('');
}

/** Desktop: all items in #mm-content (no sidebar list). Mobile: same markup in #mm-sidebar-items (content column hidden). */
function renderFlatMenuContent(data) {
  const mmContent = qs('mm-content');
  if (!mmContent || !data?.sections) return;
  mmContent.innerHTML = `
    <div class="cds--mega-menu__content-title">${data.title}</div>
    <div class="bocra-mega-menu__flat" role="list">
      ${renderFlatMenuRows(data.sections)}
    </div>`;
  mountCarbonIcons(mmContent);
}

function renderMobileFlatMenu(data, sidebarItems) {
  if (!data || !sidebarItems) return;
  sidebarItems.innerHTML = `<div class="bocra-mega-menu__flat bocra-mega-menu__flat--mobile" role="list">
    ${renderFlatMenuRows(data.sections)}
  </div>`;
  mountCarbonIcons(sidebarItems);
}

const menuData = {
  about: {
    title: 'About BOCRA',
    flatContent: true,
    sections: [
      {
        id: 'profile',
        label: 'Profile',
        desc: 'Overview of the Botswana Communications Regulatory Authority, its role, and mandate.',
        links: [{ text: 'Profile', href: '/profile.html#profile' }],
      },
      {
        id: 'history',
        label: 'History Of Communication Regulation',
        desc: 'How communications regulation has developed in Botswana.',
        links: [{ text: 'History Of Communication Regulation', href: '/profile.html#history' }],
      },
    ],
  },
  licensing: {
    title: 'Licensing',
    sections: [
      { id: 'apply', label: 'Apply for a Licence', desc: 'Apply for a new licence across telecoms, broadcasting, postal, and radio sectors. Applications are processed via the BOCRA Portal.', links: ['Telecoms licences', 'Broadcasting licences', 'Postal licences', 'Radio licences', 'View all licence types'] },
      { id: 'renew', label: 'Renew a Licence', desc: 'Renew an existing BOCRA licence online. You will need your licence number and registered contact details.', links: ['Check renewal date', 'Renewal fee schedule', 'Renew via BOCRA Portal', 'Renewal FAQs'] },
      { id: 'typeapproval', label: 'Type Approval', desc: 'All telecommunications equipment sold or used in Botswana must hold BOCRA type approval before it can be marketed.', links: ['Apply for type approval', 'Search approved equipment', 'Application requirements', 'Approved testing labs'] },
      { id: 'framework', label: 'Licensing Framework', desc: 'Regulations, guidelines, and fee structures governing all BOCRA licences across all regulated sectors.', links: ['Licensing regulations', 'Fee schedule', 'Licensing guidelines', 'Regulatory decisions'] },
    ],
  },
  consumer: {
    title: 'Consumer Protection',
    sections: [
      { id: 'rights', label: 'Consumer Rights', desc: 'Know your rights as a subscriber of telecommunications, internet, or postal services regulated by BOCRA in Botswana.', links: ['Consumer rights guide', 'Rights in Setswana', 'Know your rights (mobile)', 'Subscriber protections'] },
      { id: 'complaints', label: 'Complaints', desc: 'File a complaint against a service provider and track its status. BOCRA investigates and mediates consumer disputes.', links: ['Submit a complaint online', 'Track complaint status', 'Complaint process guide', 'Complaint FAQs'] },
      { id: 'tariffs', label: 'Tariffs & Pricing', desc: 'Compare approved tariffs and monitor data pricing across mobile and fixed operators in Botswana.', links: ['Tariff comparison tool', 'Data price monitor', 'Approved call rates', 'Broadband pricing'] },
      { id: 'faqs', label: 'FAQs & Self-Help', desc: 'Frequently asked questions and self-service guides to help consumers resolve common issues without filing a formal complaint.', links: ['General FAQs', 'Mobile FAQs', 'Internet FAQs', 'Postal FAQs'] },
    ],
  },
  digital: {
    title: 'Digital Services',
    sections: [
      { id: 'internet', label: 'Internet Regulation', desc: 'Oversight of internet service providers and electronic communications services operating in Botswana.', links: ['Internet licences', 'ISP directory', 'Electronic transactions', 'Net neutrality policy'] },
      { id: 'domain', label: '.BW Domain Registry', desc: 'Check availability and register .bw domain names through BOCRA-accredited registrars across Botswana.', links: ['Check domain availability', 'Registrar directory', 'Domain policies', 'WHOIS lookup'] },
      { id: 'cyber', label: 'Cybersecurity', desc: 'Cybersecurity alerts, incident reporting, and digital safety resources published by BOCRA for citizens and businesses.', links: ['Cybersecurity alerts', 'Report a cyber incident', 'Security advisories', 'Digital safety tips'] },
      { id: 'data', label: 'Data & Statistics', desc: 'Interactive dashboards, open data downloads, and quarterly sector statistics for the communications industry.', links: ['Telecoms statistics', 'Interactive dashboard', 'Open data API', 'QoS monitoring data'] },
    ],
  },
  media: {
    title: 'Media',
    sections: [
      {
        id: 'news',
        label: 'News',
        desc: 'Press releases, regulatory notices, and public announcements from BOCRA.',
        links: [
          { text: 'All news', href: '/news.html' },
          { text: 'Press releases', href: 'https://www.bocra.org.bw/' },
          { text: 'Public notices', href: 'https://www.bocra.org.bw/' },
        ],
      },
      {
        id: 'events-speeches',
        label: 'Events and speeches',
        desc: 'Stakeholder forums, consultations, and official speeches.',
        links: [
          { text: 'Events', href: '/news.html#events' },
          { text: 'Speeches', href: '/news.html#speeches' },
          { text: 'Public consultations', href: 'https://www.bocra.org.bw/' },
        ],
      },
    ],
  },
};

let activeMenu = null;
let mobileBackTimer = null;

function isMobileTabletView() {
  return window.matchMedia('(max-width: 1055px)').matches;
}

function qs(id) {
  return document.getElementById(id);
}

function headerEl() {
  return document.querySelector('.cds--header');
}

function menuToggleEl() {
  return document.getElementById('bocra-menu-toggle');
}

function closeMobileNav() {
  const header = headerEl();
  const toggle = menuToggleEl();
  const megaMenu = qs('mega-menu');
  const overlay = qs('mm-overlay');
  header?.classList.remove('bocra-header--nav-open');
  if (megaMenu) {
    megaMenu.classList.remove('cds--mega-menu--open');
    megaMenu.classList.remove('bocra-mobile-forward');
    megaMenu.classList.remove('bocra-mobile-backward');
  }
  if (overlay) overlay.classList.remove('cds--mega-menu__overlay--visible');
  activeMenu = null;
  if (toggle) {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
  }
}

function toggleMobileNav() {
  const header = headerEl();
  const toggle = menuToggleEl();
  if (!header || !toggle) return;
  const wasOpen = header.classList.contains('bocra-header--nav-open');
  if (!wasOpen) {
    // Only play slide animation for explicit menu opens from the toggle.
    header.classList.remove('bocra-header--nav-no-anim');
  }
  if (!header.classList.contains('bocra-header--nav-open') && activeMenu) {
    closeMenu();
  }
  const nowOpen = header.classList.toggle('bocra-header--nav-open');
  toggle.setAttribute('aria-expanded', nowOpen ? 'true' : 'false');
  toggle.setAttribute('aria-label', nowOpen ? 'Close menu' : 'Open menu');
}

function openMobileNav() {
  const header = headerEl();
  const toggle = menuToggleEl();
  if (!header || !toggle) return;
  header.classList.add('bocra-header--nav-open');
  toggle.setAttribute('aria-expanded', 'true');
  toggle.setAttribute('aria-label', 'Close menu');
}

function renderSection(section) {
  const mmContent = qs('mm-content');
  if (!mmContent || !section) return;
  mmContent.innerHTML = `
    <div class="cds--mega-menu__content-title">${section.label}</div>
    <div class="cds--mega-menu__content-desc">${section.desc}</div>
    <div class="cds--mega-menu__links">
      ${section.links.map((l) => renderMegaMenuLink(l)).join('')}
    </div>`;
  mountCarbonIcons(mmContent);
}

function renderMobileSidebarAccordion(data, sidebarItems) {
  if (!data || !sidebarItems) return;
  sidebarItems.innerHTML = data.sections
    .map(
      (s, i) => `
    <button type="button" class="cds--mega-menu__sidebar-item${i === 0 ? ' active' : ''}"
            data-section="${s.id}"
            aria-expanded="${i === 0 ? 'true' : 'false'}">
      ${s.label}
      ${MOBILE_CHEVRON}
    </button>
    <div class="cds--mega-menu__sidebar-panel${i === 0 ? ' is-open' : ''}" data-panel-for="${s.id}">
      <div class="cds--mega-menu__content-desc">${s.desc}</div>
      <div class="cds--mega-menu__links">
        ${s.links.map((l) => renderMegaMenuLink(l)).join('')}
      </div>
    </div>`
    )
    .join('');
  mountCarbonIcons(sidebarItems);
}

function openMenu(key) {
  const data = menuData[key];
  if (!data) return;
  closeMobileNav();
  activeMenu = key;

  const megaMenu = qs('mega-menu');
  const overlay = qs('mm-overlay');
  const sidebarTitle = qs('mm-sidebar-title');
  const sidebarItems = qs('mm-sidebar-items');

  document.querySelectorAll('.cds--header__menu-item').forEach((btn) => {
    const isThis = btn.dataset.menu === key;
    btn.classList.toggle('cds--header__menu-item--active', isThis);
    btn.setAttribute('aria-expanded', isThis ? 'true' : 'false');
  });

  sidebarTitle.textContent = data.title;
  megaMenu.classList.toggle('bocra-mega-menu--flat', Boolean(data.flatContent));

  if (data.flatContent) {
    if (isMobileTabletView()) {
      renderMobileFlatMenu(data, sidebarItems);
      if (mobileBackTimer) {
        window.clearTimeout(mobileBackTimer);
        mobileBackTimer = null;
      }
      megaMenu.classList.remove('bocra-mobile-backward');
      megaMenu.classList.add('bocra-mobile-forward');
    } else {
      sidebarItems.innerHTML = '';
      renderFlatMenuContent(data);
    }
  } else if (isMobileTabletView()) {
    renderMobileSidebarAccordion(data, sidebarItems);
    if (mobileBackTimer) {
      window.clearTimeout(mobileBackTimer);
      mobileBackTimer = null;
    }
    megaMenu.classList.remove('bocra-mobile-backward');
    megaMenu.classList.add('bocra-mobile-forward');
  } else {
    sidebarItems.innerHTML = data.sections
      .map(
        (s, i) => `
    <button type="button" class="cds--mega-menu__sidebar-item${i === 0 ? ' active' : ''}"
            data-section="${s.id}">
      ${s.label}
      ${ARROW}
    </button>`
      )
      .join('');
    mountCarbonIcons(sidebarItems);
    renderSection(data.sections[0]);
  }
  megaMenu.classList.add('cds--mega-menu--open');
  overlay.classList.add('cds--mega-menu__overlay--visible');
}

function closeMenu() {
  activeMenu = null;
  const megaMenu = qs('mega-menu');
  const overlay = qs('mm-overlay');
  if (mobileBackTimer) {
    window.clearTimeout(mobileBackTimer);
    mobileBackTimer = null;
  }
  if (megaMenu) megaMenu.classList.remove('cds--mega-menu--open');
  if (megaMenu) {
    megaMenu.classList.remove('bocra-mega-menu--flat');
    megaMenu.classList.remove('bocra-mobile-forward');
    megaMenu.classList.remove('bocra-mobile-backward');
  }
  if (overlay) overlay.classList.remove('cds--mega-menu__overlay--visible');
  document.querySelectorAll('.cds--header__menu-item').forEach((btn) => {
    btn.classList.remove('cds--header__menu-item--active');
    btn.setAttribute('aria-expanded', 'false');
  });
  closeMobileNav();
}

function backToMobileNavList() {
  activeMenu = null;
  const megaMenu = qs('mega-menu');
  const overlay = qs('mm-overlay');
  const header = headerEl();
  if (mobileBackTimer) {
    window.clearTimeout(mobileBackTimer);
    mobileBackTimer = null;
  }

  document.querySelectorAll('.cds--header__menu-item').forEach((btn) => {
    btn.classList.remove('cds--header__menu-item--active');
    btn.setAttribute('aria-expanded', 'false');
  });

  if (isMobileTabletView() && megaMenu) {
    megaMenu.classList.remove('bocra-mobile-forward');
    megaMenu.classList.add('bocra-mobile-backward');
    mobileBackTimer = window.setTimeout(() => {
      megaMenu.classList.remove('cds--mega-menu--open');
      megaMenu.classList.remove('bocra-mobile-backward');
      if (overlay) overlay.classList.remove('cds--mega-menu__overlay--visible');
      // Returning to the mobile menu list should not replay header slide animation.
      header?.classList.add('bocra-header--nav-no-anim');
      openMobileNav();
      mobileBackTimer = null;
    }, 280);
    return;
  }

  if (megaMenu) megaMenu.classList.remove('cds--mega-menu--open');
  if (overlay) overlay.classList.remove('cds--mega-menu__overlay--visible');
  openMobileNav();
}

function initMegaMenu() {
  const megaMenu = qs('mega-menu');
  const overlay = qs('mm-overlay');
  const sidebarItems = qs('mm-sidebar-items');
  if (!megaMenu || !overlay || !sidebarItems) return;

  const megaContain = megaMenu.querySelector('.bocra-shell__contain');
  if (megaContain && !megaContain.querySelector('.cds--mega-menu__mobile-back')) {
    const backButton = document.createElement('button');
    backButton.type = 'button';
    backButton.className = 'cds--mega-menu__mobile-back cds--side-nav__link';
    backButton.setAttribute('part', 'menu-link back-button');
    backButton.setAttribute('aria-label', 'Back to main menu');
    backButton.innerHTML = `
      <span class="cds--side-nav__link-text" part="menu-link-text back-button-text">
        <svg focusable="false" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" fill="currentColor" aria-hidden="true" width="16" height="16" viewBox="0 0 16 16">
          <path d="M5 8L10 3 10.7 3.7 6.4 8 10.7 12.3 10 13z"></path>
        </svg>
        Back
      </span>`;
    megaContain.prepend(backButton);

    backButton.addEventListener('click', (e) => {
      e.stopPropagation();
      backToMobileNavList();
      const firstNavItem = document.querySelector('#bocra-header-nav .cds--header__menu-item');
      firstNavItem?.focus();
    });
  }

  menuToggleEl()?.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleMobileNav();
  });

  sidebarItems.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-section]');
    if (!btn || !activeMenu) return;
    if (menuData[activeMenu].flatContent) return;
    const sectionId = btn.dataset.section;
    const section = menuData[activeMenu].sections.find((s) => s.id === sectionId);
    if (!section) return;

    if (isMobileTabletView()) {
      const isActive = btn.classList.contains('active');
      const panel = sidebarItems.querySelector(`.cds--mega-menu__sidebar-panel[data-panel-for="${sectionId}"]`);
      if (!panel) return;

      if (isActive) {
        btn.classList.remove('active');
        btn.setAttribute('aria-expanded', 'false');
        panel.classList.remove('is-open');
        return;
      }

      sidebarItems.querySelectorAll('.cds--mega-menu__sidebar-item').forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-expanded', 'false');
      });
      sidebarItems.querySelectorAll('.cds--mega-menu__sidebar-panel').forEach((p) => p.classList.remove('is-open'));

      btn.classList.add('active');
      btn.setAttribute('aria-expanded', 'true');
      panel.classList.add('is-open');
      return;
    }

    sidebarItems.querySelectorAll('.cds--mega-menu__sidebar-item').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    renderSection(section);
  });

  document.querySelectorAll('.cds--header__menu-item[data-menu]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const key = btn.dataset.menu;
      if (activeMenu === key) closeMenu();
      else openMenu(key);
    });
  });

  overlay.addEventListener('click', closeMenu);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMenu();
    }
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.cds--header') && !megaMenu.contains(e.target)) {
      closeMobileNav();
    }
    if (activeMenu && !megaMenu.contains(e.target) && !e.target.closest('.cds--header__menu-item')) {
      closeMenu();
    }
  });
}

document.addEventListener('DOMContentLoaded', initMegaMenu);
