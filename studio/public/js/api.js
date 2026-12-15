// Fetch wrapper for the Site Studio API (same origin, cookie + X-Studio header).
export class ApiError extends Error {
  constructor(status, data) {
    super(data?.error || `Request failed (${status})`);
    Object.assign(this, { status, code: data?.code, detail: data?.detail });
  }
}

const listeners = new Set();
export const onApiError = (fn) => listeners.add(fn);

export async function api(path, body, { method, raw, query } = {}) {
  const qs = query ? '?' + new URLSearchParams(query) : '';
  const res = await fetch(`/__studio/api/${path}${qs}`, {
    method: method || (body !== undefined || raw ? 'POST' : 'GET'),
    headers: { 'X-Studio': '1', ...(raw ? { 'Content-Type': 'application/octet-stream' } : body !== undefined ? { 'Content-Type': 'application/json' } : {}) },
    body: raw ?? (body !== undefined ? JSON.stringify(body) : undefined),
    credentials: 'same-origin',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new ApiError(res.status, data);
    listeners.forEach((fn) => fn(err));
    throw err;
  }
  return data;
}

export const get = (path, query) => api(path, undefined, { query });
