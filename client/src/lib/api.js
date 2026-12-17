const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

/**
 * Core fetch wrapper. Uses credentials: 'include' for cookie-based auth.
 * Throws a normalized ApiError on failure.
 */
export async function apiFetch(path, options = {}) {
  const { skipAuth, ...rest } = options;
  const headers = { 'Content-Type': 'application/json', ...rest.headers };

  const res = await fetch(`${API_BASE}${path}`, { 
    ...rest, 
    headers,
    credentials: 'include'
  });

  if (!res.ok) {
    let body = {};
    try {
      body = await res.json();
    } catch {
      // non-JSON error response
    }
    const err = new Error(body.message || `Request failed (${res.status})`);
    err.code = body.error || 'UNKNOWN_ERROR';
    err.status = res.status;
    err.fields = body.fields;
    throw err;
  }

  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  get: (path) => apiFetch(path),

  post: (path, body, opts) =>
    apiFetch(path, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
      ...opts,
    }),

  patch: (path, body) =>
    apiFetch(path, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  delete: (path) =>
    apiFetch(path, { method: 'DELETE' }),
};

export { API_BASE };
