const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4400/api').replace(/\/$/, '');

/**
 * Wrapper around fetch that attaches the Bearer access token and parses JSON responses.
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
    headers,
  });

  // Attempt one silent access-token refresh on 401 if a refresh token is available
  if (response.status === 401 && path !== '/auth/login' && path !== '/auth/refresh') {
    const refreshToken = localStorage.getItem('refreshtoken');
    if (refreshToken) {
      const refreshRes = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshtoken: refreshToken }),
      });

      if (refreshRes.ok) {
        const refreshData = await refreshRes.json();
        if (refreshData.accesstoken) {
          localStorage.setItem('accesstoken', refreshData.accesstoken);
          response = await fetch(`${API_BASE_URL}${path}`, {
            ...options,
            headers: {
              ...headers,
              Authorization: `Bearer ${refreshData.accesstoken}`,
            },
          });
        }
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
