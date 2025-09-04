const API_BASE = '/api';

export async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'include',
  });

  let data;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const message = (data && (data.message || data.msg)) || `Request failed: ${res.status}`;
    throw new Error(message);
  }

  return data;
}

export const AuthApi = {
  signup: (payload) =>
    apiRequest('/auth/signup', { method: 'POST', body: payload }),

  login: async (payload) => {
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: payload,
    });

    // ✅ normalize: backend always sends { user, token }
    return {
      user: res.user,
      token: res.token,
    };
  },

  forgot: (payload) =>
    apiRequest('/auth/forgot', { method: 'POST', body: payload }),

  reset: (payload) =>
    apiRequest('/auth/reset', { method: 'POST', body: payload }),

  me: (token) => apiRequest('/auth/me', { token }),

  changePassword: (token, payload) =>
    apiRequest('/auth/change_password', {
      method: 'POST',
      token,
      body: payload,
    }),

  getUsers: (token) => apiRequest('/auth/users', { token }),

  deleteUser: (token, userId) =>
    apiRequest(`/auth/users/${userId}`, { method: 'DELETE', token }),
};
