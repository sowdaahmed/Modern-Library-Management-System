// /src/lib/api.js

// You can override this at runtime by setting window.__API_BASE__ = 'http://host:port/api'
const API_BASE = typeof window !== "undefined" && window.__API_BASE__
  ? window.__API_BASE__
  : "/api";

/**
 * apiRequest
 * - Sends JSON requests
 * - Uses Authorization: Bearer <token> (header-based JWT)
 * - Does NOT include cookies (avoids CSRF/422 issues when server expects header tokens)
 * - Returns parsed JSON or throws with a helpful message
 */
export async function apiRequest(path, { method = "GET", body, token } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const opts = {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    // IMPORTANT: do not include cookies; we're using header-based JWTs
    // credentials: "include",
  };

  const res = await fetch(`${API_BASE}${path}`, opts);

  // Attempt to parse JSON safely
  let data = null;
  try {
    data = await res.json();
  } catch {
    // no JSON body returned
  }

  if (!res.ok) {
    // Prefer explicit API message fields if present
    const apiMsg =
      (data && (data.message || data.msg || data.error || data.detail)) || null;

    // Fall back to status + statusText
    const fallback = `Request failed: ${res.status}${
      res.statusText ? ` ${res.statusText}` : ""
    }`;

    throw new Error(apiMsg || fallback);
  }

  return data;
}

export const AuthApi = {
  signup: (payload) =>
    apiRequest("/auth/signup", { method: "POST", body: payload }),

  login: async (payload) => {
    const res = await apiRequest("/auth/login", {
      method: "POST",
      body: payload,
    });

    // ✅ normalize: backend always sends { user, token }
    return {
      user: res.user,
      token: res.token,
    };
  },

  forgot: (payload) =>
    apiRequest("/auth/forgot", { method: "POST", body: payload }),

  reset: (payload) =>
    apiRequest("/auth/reset", { method: "POST", body: payload }),

  me: (token) => apiRequest("/auth/me", { token }),

  changePassword: (token, payload) =>
    apiRequest("/auth/change_password", {
      method: "POST",
      token,
      body: payload,
    }),

  getUsers: (token) => apiRequest("/auth/users", { token }),

  deleteUser: (token, userId) =>
    apiRequest(`/auth/users/${userId}`, { method: "DELETE", token }),
};

export { API_BASE };
