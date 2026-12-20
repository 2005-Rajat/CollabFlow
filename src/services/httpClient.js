const API_BASE = (
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? "" : "http://localhost:8080")
).replace(/\/$/, "");
let accessToken = null;
let refreshInFlight = null;
let csrfToken = null;
let csrfInFlight = null;

async function csrf() {
  if (!csrfInFlight) {
    csrfInFlight = (async () => {
      const response = await fetch(`${API_BASE}/api/auth/csrf`, { credentials: "include" });
      if (!response.ok) throw new Error(`Could not initialize request security token (${response.status})`);
      const data = await response.json();
      if (typeof data.token !== "string" || !data.token) throw new Error("The server did not provide a request security token.");
      csrfToken = data.token;
    })().finally(() => { csrfInFlight = null; });
  }
  await csrfInFlight;
}

async function request(path, { method = "GET", body, auth = false, retry = true } = {}) {
  const requiresCsrf = !["GET", "HEAD", "OPTIONS"].includes(method);
  if (requiresCsrf) await csrf();

  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth && accessToken) headers.Authorization = `Bearer ${accessToken}`;
  if (requiresCsrf) headers["X-XSRF-TOKEN"] = csrfToken;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method, headers, credentials: "include", body: body === undefined ? undefined : JSON.stringify(body), signal: controller.signal,
    });
  } catch (error) {
    if (error.name === "AbortError") throw new Error("The server took too long to respond. Please try again.");
    throw new Error("Could not reach the CollabFlow server. Check the API URL and try again.");
  } finally { clearTimeout(timeout); }
  if (response.status === 401 && auth && retry) {
    try { await refreshSession(); return request(path, { method, body, auth, retry: false }); }
    catch { accessToken = null; }
  }
  if (!response.ok) {
    let payload = {};
    try { payload = await response.json(); } catch { /* empty response */ }
    throw new Error(payload.message || payload.detail || `Request failed (${response.status})`);
  }
  if (response.status === 204 || response.status === 202) return null;
  return response.json();
}

export async function login(email, password) {
  const data = await request("/api/auth/login", { method: "POST", body: { email, password } });
  accessToken = data.accessToken;
  return data.user;
}

export async function refreshSession() {
  if (!refreshInFlight) refreshInFlight = (async () => {
    const data = await request("/api/auth/refresh", { method: "POST", retry: false });
    accessToken = data.accessToken;
    return data.user;
  })().finally(() => { refreshInFlight = null; });
  return refreshInFlight;
}

export async function logout() {
  try { await request("/api/auth/logout", { method: "POST", auth: true }); } finally { accessToken = null; }
}

export const authApi = {
  register: (role, payload) => request(`/api/auth/register/${role}`, { method: "POST", body: payload }),
  forgotPassword: (email) => request("/api/auth/password/forgot", { method: "POST", body: { email } }),
  resetPassword: (token, newPassword) => request("/api/auth/password/reset", { method: "POST", body: { token, newPassword } }),
  verifyEmail: (token) => request("/api/auth/verify-email", { method: "POST", body: { token } }),
};

export function clearAccessToken() { accessToken = null; }

// Authenticated read helper for feature APIs that live outside the auth module.
export function apiGet(path, options = {}) { return request(path, { ...options, method: "GET", auth: true }); }
