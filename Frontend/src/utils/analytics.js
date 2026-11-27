/**
 * Lightweight client-side event tracker for landing & pricing interactions.
 */
export function trackEvent(eventName, payload = {}) {
  if (import.meta.env.DEV) {
    console.debug('[analytics]', eventName, payload);
  }
}
