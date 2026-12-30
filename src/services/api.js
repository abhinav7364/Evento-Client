const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4400/api').replace(/\/$/, '');

let inMemoryAccessToken = null;
let authVersion = 0;
let refreshPromise = null;
let sessionRestorePromise = null;

/**
 * Safely decodes the role claim from a Base64URL-encoded JWT payload.
 */
function decodeRoleFromToken(token) {
  if (typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3 || !parts[1]) return null;

  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padding = (4 - (base64.length % 4)) % 4;
    const padded = base64 + '='.repeat(padding);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const json = new TextDecoder().decode(bytes);
    const decoded = JSON.parse(json);
    return typeof decoded?.role === 'string' && decoded.role ? decoded.role : null;
  } catch {
    return null;
  }
}

/**
 * Returns the current in-memory JWT access token (never stored in localStorage).
 */
export function getAccessToken() {
  return inMemoryAccessToken;
}

/**
 * Stores the JWT access token in memory, bumps the session version, and syncs role metadata.
 */
export function setAccessToken(token, role) {
  authVersion += 1;
  inMemoryAccessToken = token || null;
  localStorage.removeItem('accesstoken');
  localStorage.removeItem('refreshtoken');

  const resolvedRole = role || (token ? decodeRoleFromToken(token) : null);
  if (resolvedRole) {
    localStorage.setItem('role', resolvedRole);
  }

  window.dispatchEvent(new Event('auth-change'));
}

/**
 * Clears in-memory token and local metadata, and bumps the session version.
 */
export function clearAuthSession() {
  authVersion += 1;
  inMemoryAccessToken = null;
  localStorage.removeItem('accesstoken');
  localStorage.removeItem('refreshtoken');
  localStorage.removeItem('role');
  window.dispatchEvent(new Event('auth-change'));
}

/**
 * Performs a single-flight refresh request using the HttpOnly refresh cookie.
 * Ignores stale results if login or logout changed authVersion while the request was in flight.
 */
export async function refreshAccessToken() {
  if (!refreshPromise) {
    const versionAtStart = authVersion;

    refreshPromise = (async () => {
      try {
        const refreshRes = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: 'POST',
          credentials: 'include',
        });

        if (authVersion !== versionAtStart) {
          return inMemoryAccessToken;
        }

        if (!refreshRes.ok) {
          return null;
        }

        const refreshData = await refreshRes.json().catch(() => ({}));
        if (authVersion !== versionAtStart) {
          return inMemoryAccessToken;
        }

        if (!refreshData.accesstoken) {
          return null;
        }

        setAccessToken(refreshData.accesstoken);
        return refreshData.accesstoken;
      } catch {
        return authVersion !== versionAtStart ? inMemoryAccessToken : null;
      }
    })().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}

/**
 * Restores an authenticated session on page reload via the HttpOnly refresh cookie.
 * Preserves any newer login/logout state if authVersion changed while restoration was pending.
 */
export async function restoreSession() {
  if (inMemoryAccessToken) {
    return { token: inMemoryAccessToken, role: localStorage.getItem('role') };
  }

  if (!sessionRestorePromise) {
    const versionAtStart = authVersion;

    sessionRestorePromise = (async () => {
      const token = await refreshAccessToken();

      if (authVersion !== versionAtStart) {
        return {
          token: inMemoryAccessToken,
          role: localStorage.getItem('role'),
        };
      }

      if (!token) {
        clearAuthSession();
        return { token: null, role: null };
      }

      return { token, role: localStorage.getItem('role') };
    })().finally(() => {
      sessionRestorePromise = null;
    });
  }

  return sessionRestorePromise;
}

/**
 * Wrapper around fetch that attaches the in-memory Bearer access token, sends HttpOnly cookies,
 * performs a single shared silent refresh on 401, and clears auth + redirects on refresh failure.
 */
export async function apiRequest(path, options = {}) {
  const token = getAccessToken();
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(!isFormData ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  let response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers,
  });

  const isAuthBypassPath =
    path === '/auth/login' || path === '/auth/refresh' || path === '/auth/logout';

  if (response.status === 401 && !isAuthBypassPath) {
    const newAccessToken = await refreshAccessToken();

    if (newAccessToken) {
      response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        credentials: 'include',
        headers: {
          ...headers,
          Authorization: `Bearer ${newAccessToken}`,
        },
      });
    } else {
      clearAuthSession();
      if (window.location.pathname !== '/login') {
        window.location.replace('/login');
      }
    }
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Request failed');
  }

  return data;
}

export { API_BASE_URL };
