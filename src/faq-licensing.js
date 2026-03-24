/**
 * Licensing / consumer FAQs — Carbon accordion markup + toggle behaviour.
 */

const ARROW_SVG = `<svg class="cds--accordion__arrow" width="16" height="16" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path fill="currentColor" d="M11 8L6 13 5.3 12.3 9.6 8 5.3 3.7 6 3z"/></svg>`;

const FAQ_ITEMS = [
  {
    q: 'Can I use the frequency allocated throughout the country (can I use the frequency allocated for geographical area A at area B)?',
    a: 'Radio licenses are issued per geographical (40 km) location unless advised otherwise; if you need to change location you must submit an application requesting reuse of the same frequency in another area. If the frequency is not used in the area where you want to use it you may be authorized to use it. The frequency allocated for one location is strictly for that area and may not be reused in another area without the consent of BOCRA.',
  },
  {
    q: 'Can I buy radios for personal use from outside the country?',
    a: 'BOCRA encourages customers to buy radio equipment from local, recognized radio dealers so faulty equipment can be returned for repair and so programming or deprogramming can be done locally. It is illegal to enter the country with radio equipment that has not been licensed, unless on the express authority of BOCRA.',
  },
  {
    q: 'Do I have to type approve equipment that is already type approved?',
    a: 'Type approval of radio equipment has to be done for every equipment that comes into the market, unless the equipment has been type approved with BOCRA by the manufacturer on behalf of the distributor. BOCRA also needs to satisfy itself that the equipment complies with the standards and technical information provided on the previous application. Any variation on the software will require a new type approval.',
  },
  {
    q: 'How does a radio dealer assist in acquiring a radio licence?',
    a: 'A radio dealer is a company with the expertise to maintain radio equipment. It sells radios, repairs them, and programs radios to the allocated frequency or deprograms them when no longer in use. It understands the impact radio equipment may have on human health and the importance of tuning radios to the allocated frequency.',
  },
  {
    q: 'What are the requirements to have equipment type approved?',
    a: 'For type approval you need to complete a type approval form with your business details and technical specifications of the equipment, a type approval certificate from Region 1 (Africa and Europe) or any recognized regulator, and a declaration of conformity from the manufacturer. You must also have a repair centre locally or a local office where equipment can be taken for repair, even if you import from outside the country.',
  },
  {
    q: 'What are the requirements to sell and maintain radio equipment, and how do I get the licence?',
    a: 'To repair or distribute (sell) radio equipment you require a radio dealer’s licence from BOCRA after demonstrating expertise with radio equipment, having test equipment to test and tune radios to the allocated frequency, and showing you can sustain the business financially. Refer to the requirements for a dealer’s licence.',
  },
  {
    q: 'How do I dispose of radios I no longer need?',
    a: 'A company wishing to dispose of radio equipment must write to BOCRA stating what they intend to do with radios they no longer require. Depending on whether radios are still serviceable or unusable, they may go to a radio dealer for deprogramming; unusable equipment may need a boarding certificate. Equipment in good working order, once deprogrammed, may be sold to a licensed operator, the acquiring company must be willing to licence them, or they may go to auctioneers. Radios must be licensed under the Telecommunications Act whether in use or not.',
  },
  {
    q: 'How long does it take to get a radio licence?',
    a: 'Normally a maximum of three working days, subject to availability of the information submitted by the applicant.',
  },
  {
    q: 'What are the requirements to get a radio licence?',
    a: 'Complete the frequency application form from the BOCRA website (www.bocra.org.bw) under Applications, clearly indicating the type of service and areas of operation. Include a copy of company registration. A licence renewal form must also be completed with details of equipment to be used (serial numbers, make, and model).',
  },
  {
    q: 'How do I get a radio licence to operate a cab company?',
    a: 'Complete the frequency application form from the BOCRA website (www.bocra.org.bw) under Applications, clearly indicating the type of service and areas of operation. Include company registration. Complete the licence renewal form with equipment details (serial numbers, make, and model).',
  },
  {
    q: 'How can I obtain more information on growth trends of telecommunication services in Botswana (e.g. mobile penetration)?',
    a: 'BOCRA will publish growth trends for various telecommunication market segments on its website.',
  },
  {
    q: 'What are value-added networks (VANs)?',
    a: 'Value-added networks (VANs) provide additional functions that increase the value of basic telecommunication services and the infrastructure they are built on.',
  },
  {
    q: 'Who do I complain to if a provider’s service is poor (BTC, Mascom, Orange, BotsNet, Mega Internet, etc.)?',
    a: 'You must first contact or complain to your service provider. If all channels are exhausted, contact the Consumer Affairs Manager or Compliance Department at 395 7755.',
  },
  {
    q: 'What are the fees for internet service provider, data service provider, and private network licences?',
    a: 'Initial fee P10,000.00 (once off) and annual fee P3,000.00. Both attract Value Added Tax (VAT).',
  },
  {
    q: 'How can I get the licence for my citizen band radio station?',
    a: 'You can get the application forms from BOCRA.',
  },
];

function esc(s) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderAccordion(items) {
  const lis = items
    .map((item, i) => {
      const n = i + 1;
      return `<li class="cds--accordion__item">
  <button type="button" class="cds--accordion__heading" aria-expanded="false" aria-controls="faq-panel-${n}" id="faq-trigger-${n}">
    ${ARROW_SVG}
    <div class="cds--accordion__title">${esc(item.q)}</div>
  </button>
  <div class="cds--accordion__wrapper" id="faq-panel-${n}" role="region" aria-labelledby="faq-trigger-${n}">
    <div class="cds--accordion__content">
      <p>${esc(item.a)}</p>
    </div>
  </div>
</li>`;
    })
    .join('\n');

  return `<ul class="cds--accordion cds--accordion--start bocra-faq-accordion" data-bocra-accordion>
${lis}
</ul>`;
}

function bindAccordion(root) {
  root.querySelectorAll('[data-bocra-accordion] .cds--accordion__heading').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.cds--accordion__item');
      if (!item) return;
      const open = item.classList.toggle('cds--accordion__item--active');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });
}

export function mountLicensingFaq() {
  const mount = document.getElementById('bocra-faq-accordion-root');
  if (!mount) return;

  mount.innerHTML = renderAccordion(FAQ_ITEMS);
  bindAccordion(mount);
}
