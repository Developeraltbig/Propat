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
  startSearch: (payload) =>
    request("/api/search", { method: "POST", body: JSON.stringify(payload) }),
  getJobStatus: (jobId) => request(`/api/search/${jobId}`),
  createAutoDemo: (kind) =>
    request("/api/auto-demo", {
      method: "POST",
      body: JSON.stringify({ kind }),
    }),
  getWorkspace: (id) => request(`/api/workspaces/${id}`),
  buildExportUrl: (workspaceId, params) => {
    const qs = new URLSearchParams({
      ...params,
      token: getStoredToken(),
    }).toString();
    return `/api/workspaces/${workspaceId}/export?${qs}`;
  },
};
