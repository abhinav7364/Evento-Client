const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4400/api').replace(/\/$/, '');

let refreshPromise = null;

/**
 * Clears local authentication metadata (refresh tokens live solely in HttpOnly cookies).
 */
export function clearAuthSession() {
  localStorage.removeItem('accesstoken');
  localStorage.removeItem('refreshtoken');
  localStorage.removeItem('role');
  window.dispatchEvent(new Event('auth-change'));
}

/**
 * Performs a single-flight refresh request using the HttpOnly refresh cookie.
 */
async function refreshAccessToken() {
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

        localStorage.setItem('accesstoken', refreshData.accesstoken);
        window.dispatchEvent(new Event('auth-change'));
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
 * Wrapper around fetch that attaches the Bearer access token, sends HttpOnly cookies,
 * performs a single shared silent refresh on 401, and clears auth + redirects on refresh failure.
 */
export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem('accesstoken');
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
