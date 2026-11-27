import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { logAuditorPageView } from '@/services';

/**
 * Automatically logs every page opened inside AuditorShell (§5.7 & §5.5).
 */
export function usePageViewLogger(enabled = true) {
  const location = useLocation();

  useEffect(() => {
    if (!enabled) return;
    logAuditorPageView(location.pathname + location.search, document.title);
  }, [enabled, location.pathname, location.search]);
}
