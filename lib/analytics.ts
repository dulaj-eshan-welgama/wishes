// Google Analytics. The Measurement ID starts with G- and is public, not a secret. While it is empty, nothing is loaded or counted.
export const measurementId = 'G-KCTX4EJZNY';

// Only these pages are counted. Invitations and the account page hold guests' names and private codes, so they are left out.
const COUNTED = /^\/(?:$|wishes\/|make\/|wish\/|beach\/)/;
// Only the real site is counted, not a developer's computer or a test version on Vercel.
const HOSTS = ['wishes.ddworks.online', 'wishes-tawny-sigma.vercel.app'];
// Without a consent question, Google may not keep cookies on the devices of visitors from these countries (EU, EEA, UK, Switzerland).
const NO_COOKIES = 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH'.split(' ');

declare global { interface Window { dataLayer?: unknown[] } }
// Google's script reads the "arguments" object itself, so this cannot be an arrow function with a list.
function gtag(..._: unknown[]) { (window.dataLayer ??= []).push(arguments); }

// An address without anything personal: a wish is after the # sign, and codes are after the ? sign. Only campaign names (utm_...) stay.
export function cleanAddress(address: string) {
  const url = new URL(address), kept = new URLSearchParams();
  url.searchParams.forEach((value, key) => { if (/^utm_[a-z_]+$/.test(key)) kept.append(key, value); });
  const path = COUNTED.test(url.pathname) ? url.pathname : '/';
  return url.origin + path + (kept.size ? '?' + kept : '');
}

let on = false;

// Called once on each page. The script waits until the page has loaded and the device is free, so it does not slow the page.
export function startAnalytics() {
  if (on || !measurementId || parent !== self || !HOSTS.includes(location.hostname) || !COUNTED.test(location.pathname)) return;
  on = true;
  const denied = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
  gtag('consent', 'default', { ...denied, analytics_storage: 'granted' });
  gtag('consent', 'default', { ...denied, analytics_storage: 'denied', region: NO_COOKIES });
  gtag('js', new Date());
  gtag('config', measurementId, {
    page_location: cleanAddress(location.href),
    // Always sent, because without it Google reads the full address of the page before.
    page_referrer: document.referrer ? referrer(document.referrer) : '',
    page_title: document.title,
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });
  // Another wish opened in the same tab changes only the part after the # sign. Google must not see that, so counting stops.
  addEventListener('hashchange', () => { (window as unknown as Record<string, boolean>)['ga-disable-' + measurementId] = true; }, true);

  const load = () => {
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.append(s);
  };
  const whenFree = () => { if ('requestIdleCallback' in window) requestIdleCallback(load, { timeout: 3000 }); else setTimeout(load, 1000); };
  if (document.readyState === 'complete') whenFree(); else addEventListener('load', whenFree, { once: true });
}

// Our own pages are cleaned. Of other sites, only the name is kept.
const referrer = (address: string) => {
  try { const url = new URL(address); return HOSTS.includes(url.hostname) ? cleanAddress(address) : url.origin + '/'; } catch { return ''; }
};

// Counts a wish that was sent. Never pass names, messages or links here.
export function countShare(method: 'whatsapp' | 'copy_link', occasion: string, design: string) {
  if (on) gtag('event', 'share', { method, content_type: occasion, item_id: design });
}
