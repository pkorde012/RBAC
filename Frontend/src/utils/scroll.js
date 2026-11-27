/**
 * Instantly resets window scroll position to top (used on route transitions).
 */
export function scrollToTopInstant() {
  if (typeof window !== 'undefined') {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }
}
