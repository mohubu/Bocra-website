import { createRoot } from 'react-dom/client';
import {
  ArrowRight,
  ChartLine,
  ChevronDown,
  Close,
  DocumentDownload,
  DocumentSecurity,
  Email,
  FaceDissatisfied,
  FaceNeutral,
  FaceSatisfied,
  License,
  Locked,
  LogoFacebook,
  LogoInstagram,
  LogoLinkedin,
  LogoX,
  LogoYoutube,
  Menu,
  NetworkPublic,
  Phone,
  PhoneIp,
  PlayFilledAlt,
  Search,
  Security,
  Star,
  UserMultiple,
} from '@carbon/icons-react';

/** Maps `data-carbon-icon` values to @carbon/icons-react components (same glyphs as Carbon Web). */
const ICONS = {
  ArrowRight,
  ChartLine,
  ChevronDown,
  Close,
  DocumentDownload,
  DocumentSecurity,
  Email,
  FaceDissatisfied,
  FaceNeutral,
  FaceSatisfied,
  License,
  Locked,
  LogoFacebook,
  LogoInstagram,
  LogoLinkedin,
  LogoX,
  LogoYoutube,
  Menu,
  NetworkPublic,
  Phone,
  PhoneIp,
  PlayFilledAlt,
  Search,
  Security,
  Star,
  UserMultiple,
};

/**
 * Hydrate empty <span data-carbon-icon="Name" data-carbon-size="16"> with the matching Carbon icon.
 * @param {ParentNode} [scope=document.body]
 */
export function mountCarbonIcons(scope = document.body) {
  if (!scope) return;
  scope.querySelectorAll('[data-carbon-icon]:not([data-carbon-mounted])').forEach((el) => {
    const name = el.getAttribute('data-carbon-icon');
    const Icon = ICONS[name];
    if (!Icon) {
      if (typeof console !== 'undefined' && console.warn) {
        console.warn(`[bocra] Unknown Carbon icon: ${name}`);
      }
      return;
    }
    const size = Number.parseInt(el.getAttribute('data-carbon-size') || '16', 10);
    el.setAttribute('data-carbon-mounted', 'true');
    const root = createRoot(el);
    root.render(<Icon size={size} />);
  });
}
