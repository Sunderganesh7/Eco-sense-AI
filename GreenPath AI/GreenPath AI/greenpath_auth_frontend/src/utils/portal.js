const PORTAL_STORAGE_KEY = 'ecosense_main_portal_url';

function isSafeHttpUrl(candidate) {
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.origin + (parsed.pathname === '/' ? '' : parsed.pathname);
    }
  } catch {
    // Ignore invalid URLs
  }
  return null;
}

/**
 * Resolve the main Eco Sense AI dashboard URL from ?portal=, sessionStorage,
 * referrer, VITE_MAIN_PORTAL_URL, or the environment-appropriate default.
 */
export function resolveMainPortalUrl() {
  if (typeof window !== 'undefined') {
    const portalParam = new URLSearchParams(window.location.search).get('portal')?.trim();
    if (portalParam) {
      const validParam = isSafeHttpUrl(portalParam);
      if (validParam) {
        try {
          window.sessionStorage.setItem(PORTAL_STORAGE_KEY, validParam);
        } catch {
          // Ignore storage errors
        }
        return validParam;
      }
    }

    try {
      const stored = window.sessionStorage.getItem(PORTAL_STORAGE_KEY);
      if (stored) {
        const validStored = isSafeHttpUrl(stored);
        if (validStored) return validStored;
      }
    } catch {
      // Ignore storage errors
    }

    if (document.referrer) {
      const validReferrer = isSafeHttpUrl(document.referrer);
      if (validReferrer && !validReferrer.startsWith(window.location.origin)) {
        try {
          window.sessionStorage.setItem(PORTAL_STORAGE_KEY, validReferrer);
        } catch {
          // Ignore storage errors
        }
        return validReferrer;
      }
    }
  }

  const configuredPortalUrl =
    typeof import.meta !== 'undefined' && import.meta.env
      ? import.meta.env.VITE_MAIN_PORTAL_URL?.trim()
      : '';
  if (configuredPortalUrl) {
    const valid = isSafeHttpUrl(configuredPortalUrl);
    if (valid) return valid;
  }

  return typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.DEV
    ? 'http://localhost:8000'
    : 'https://eco-sense-ai-zeta.vercel.app';
}
