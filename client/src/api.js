const BASE = '/api/applications';

// Every request goes through here, so errors look the same everywhere in the app.
async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(BASE + path, {
      ...options,
      headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
    });
  } catch (cause) {
    if (cause.name === 'AbortError') throw cause;
    throw new Error('Cannot reach the server. Check that it is running, then try again.');
  }

  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(data?.message || 'Cannot reach the server. Check that it is running, then try again.');
    error.fields = data?.fields || {};
    throw error;
  }
  return data;
}

export const api = {
  list: (filters, signal) => request(`?${new URLSearchParams(filters)}`, { signal }),
  summary: (today, signal) => request(`/summary?today=${today}`, { signal }),
  create: (body) => request('', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => request(`/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  followUp: (id) => request(`/${id}/follow-up`, { method: 'POST' }),
  remove: (id) => request(`/${id}`, { method: 'DELETE' }),
};
