const TOKEN_KEY = "propat_auth_token";

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY) || "";
}

export function setStoredToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request(url, options = {}) {
  const token = getStoredToken();
  const res = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const propatApi = {
  register: (payload) =>
    request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  login: (payload) =>
    request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getMe: () => request("/api/auth/me"),

  getCapabilities: () => request("/api/search-capabilities"),
  getProductMeta: (url) =>
    request("/api/product-meta", {
      method: "POST",
      body: JSON.stringify({ url }),
    }),
  startSearch: (payload) =>
    request("/api/search", { method: "POST", body: JSON.stringify(payload) }),
  getJobStatus: (jobId) => request(`/api/search/${jobId}`),
  createAutoDemo: (kind) =>
    request("/api/auto-demo", {
      method: "POST",
      body: JSON.stringify({ kind }),
    }),

  listWorkspaces: () => request("/api/workspaces"),
  getWorkspace: (id) => request(`/api/workspaces/${id}`),
  deleteWorkspace: (id) =>
    request(`/api/workspaces/${id}`, { method: "DELETE" }),
  buildExportUrl: (workspaceId, params) => {
    const qs = new URLSearchParams({
      ...params,
      token: getStoredToken(),
    }).toString();
    return `/api/workspaces/${workspaceId}/export?${qs}`;
  },

  getAdminPrompts: (serviceType = "") =>
    request(
      `/api/admin/prompts${serviceType ? `?serviceType=${encodeURIComponent(serviceType)}` : ""}`,
    ),
  createAdminPrompt: (payload) =>
    request("/api/admin/prompts", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateAdminPrompt: (id, payload) =>
    request(`/api/admin/prompts/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  deleteAdminPrompt: (id) =>
    request(`/api/admin/prompts/${id}`, { method: "DELETE" }),
  resetAdminPrompts: () =>
    request("/api/admin/prompts/reset", { method: "POST" }),
};
