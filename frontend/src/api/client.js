const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

/**
 * Normalizes API error responses (validation arrays or single message) into a readable Error.
 */
async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const validationSummary = Array.isArray(payload?.errors)
      ? payload.errors.map((e) => e.message).join(' • ')
      : null;
    const message =
      validationSummary || payload?.message || `Request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    error.details = payload?.errors || [];
    throw error;
  }

  return payload;
}

function buildQuery(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  });
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

export const api = {
  getHealth: () => request('/health'),
  getDashboardSummary: () => request('/dashboard/summary'),

  getServices: (filters) => request(`/services${buildQuery(filters)}`),
  createService: (body) =>
    request('/services', { method: 'POST', body: JSON.stringify(body) }),
  updateService: (id, body) =>
    request(`/services/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteService: (id) => request(`/services/${id}`, { method: 'DELETE' }),

  getIncidents: (filters) => request(`/incidents${buildQuery(filters)}`),
  createIncident: (body) =>
    request('/incidents', { method: 'POST', body: JSON.stringify(body) }),
  updateIncident: (id, body) =>
    request(`/incidents/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteIncident: (id) => request(`/incidents/${id}`, { method: 'DELETE' }),

  getDeployments: (filters) => request(`/deployments${buildQuery(filters)}`),
  createDeployment: (body) =>
    request('/deployments', { method: 'POST', body: JSON.stringify(body) }),
  deleteDeployment: (id) => request(`/deployments/${id}`, { method: 'DELETE' }),
};
