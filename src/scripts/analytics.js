const measurementId = 'G-HPCWSEF8QB';
const consentKey = 'nuvik-analytics-consent-v1';
const events = new Set(['whatsapp_click', 'quote_start', 'quote_complete', 'service_view']);
const services = new Set(['web', 'software', 'automation', 'maintenance']);
const sources = new Set(['header', 'hero', 'contact', 'service', 'quote', 'other']);
let accepted = false;
let initialized = false;

function productionHost() {
  return ['nuviklabs.com', 'www.nuviklabs.com'].includes(location.hostname);
}

function loadTag() {
  if (!productionHost() || !accepted) return;
  window['ga-disable-' + measurementId] = false;
  if (initialized) return;
  initialized = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () {
    window.dataLayer.push(arguments);
  };
  window.gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  window.gtag('js', new Date());
  window.gtag('config', measurementId, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
  document.head.append(script);
}

export function track(name, details = {}) {
  if (!accepted || !initialized || !productionHost() || !events.has(name)) return;
  const params = {};
  if (services.has(details.service)) params.service_type = details.service;
  if (sources.has(details.source)) params.contact_source = details.source;
  window.gtag('event', name, params);
}

function removeAnalyticsCookies() {
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.split('=')[0].trim();
    if (name === '_ga' || name.startsWith('_ga_')) {
      document.cookie = `${name}=; Max-Age=0; Path=/`;
      if (productionHost()) document.cookie = `${name}=; Max-Age=0; Path=/; Domain=nuviklabs.com`;
    }
  }
}

export function initAnalytics() {
  const panel = document.querySelector('[data-analytics-panel]');
  if (!panel) return;
  let saved = null;
  try {
    saved = localStorage.getItem(consentKey);
  } catch {
    /* consent need not persist */
  }
  accepted = saved === 'accepted';
  if (accepted) loadTag();
  panel.hidden = saved === 'accepted' || saved === 'declined';
  const accept = panel.querySelector('[data-analytics-accept]');
  const reject = panel.querySelector('[data-analytics-reject]');
  let settingsTrigger;
  function decide(value) {
    accepted = value;
    try {
      localStorage.setItem(consentKey, value ? 'accepted' : 'declined');
    } catch {
      /* optional storage */
    }
    if (accepted) loadTag();
    else {
      window['ga-disable-' + measurementId] = true;
      if (initialized) window.gtag('consent', 'update', { analytics_storage: 'denied' });
      removeAnalyticsCookies();
      // Reload only after withdrawing active analytics, so its script cannot keep running.
      if (initialized) {
        location.reload();
        return;
      }
    }
    panel.hidden = true;
    settingsTrigger?.focus();
  }
  accept.addEventListener('click', () => decide(true));
  reject.addEventListener('click', () => decide(false));
  document.querySelectorAll('[data-analytics-settings]').forEach((button) => {
    button.hidden = false;
    button.addEventListener('click', () => {
      settingsTrigger = button;
      panel.hidden = false;
      reject.focus();
    });
  });
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || !(event.target instanceof Element)) return;
    const link = event.target.closest('a[href]');
    if (!link) return;
    const url = new URL(link.href, location.href);
    if (url.hostname !== 'wa.me') return;
    const source =
      link.id === 'send'
        ? 'quote'
        : link.id === 'service-contact'
          ? 'service'
          : link.closest('header')
            ? 'header'
            : link.closest('.hero')
              ? 'hero'
              : link.closest('#contacto')
                ? 'contact'
                : 'other';
    track('whatsapp_click', { source });
  });
}
