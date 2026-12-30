const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4400/api').replace(/\/$/, '');

let inMemoryAccessToken = null;
let refreshPromise = null;
let sessionRestorePromise = null;

function decodeRoleFromToken(token) {
  try {
    const payload = token.split('.')[1];
    if (!payload) return null;
    const decoded = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    return decoded.role || null;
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
 * Stores the JWT access token in memory and syncs non-sensitive role state.
 */
export function setAccessToken(token, role) {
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
 * Clears in-memory and local authentication metadata.
 */
export function clearAuthSession() {
  inMemoryAccessToken = null;
  localStorage.removeItem('accesstoken');
  localStorage.removeItem('refreshtoken');
  localStorage.removeItem('role');
  window.dispatchEvent(new Event('auth-change'));
}

/**
 * Performs a single-flight refresh request using the HttpOnly refresh cookie.
 */
export async function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const refreshRes = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: 'POST',
          credentials: 'include',
        });

        if (!refreshRes.ok) {
          return null;
        }

        const refreshData = await refreshRes.json().catch(() => ({}));
        if (!refreshData.accesstoken) {
          return null;
        }

        setAccessToken(refreshData.accesstoken);
        return refreshData.accesstoken;
      } catch {
        return null;
      }
    })().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}

/**
 * Restores an authenticated session on page reload via the HttpOnly refresh cookie.
 * Does not redirect so public pages can still render cleanly for guests.
 */
export async function restoreSession() {
  if (inMemoryAccessToken) {
    return { token: inMemoryAccessToken, role: localStorage.getItem('role') };
  }

  if (!sessionRestorePromise) {
    sessionRestorePromise = (async () => {
      const token = await refreshAccessToken();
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
