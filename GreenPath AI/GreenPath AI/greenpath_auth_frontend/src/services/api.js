/**
 * GreenPath AI — Frontend API Client
 * Connects to the deployed GreenPath FastAPI backend on Render.
 */

const rawApiBase = (
  (typeof import.meta !== 'undefined' &&
    import.meta.env &&
    (import.meta.env.VITE_API_BASE_URL?.trim() || import.meta.env.VITE_API_URL?.trim())) ||
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.DEV
    ? 'http://localhost:5000'
    : 'https://eco-sense-ai-3-7fc7.onrender.com')
).replace(/\/+$/, '');

const BASE_URL = rawApiBase.endsWith('/api/v1') ? rawApiBase : `${rawApiBase}/api/v1`;

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('greenpath_access_token');
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Remove Content-Type for FormData uploads
  if (options.body instanceof FormData) {
    delete headers['Content-Type'];
  }

  const controller = new AbortController();
  const timeoutMs = options.timeout || 30000;
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers,
      signal: options.signal || controller.signal,
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const errMsg =
        (typeof data.detail === 'string' ? data.detail : null) ||
        data.message ||
        data.error ||
        `Request failed with status ${response.status}`;
      throw new Error(errMsg);
    }

    return data;
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Request timed out. The backend service may be waking up — please try again.');
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

function normalizeAuthResponse(data) {
  if (data && data.success !== undefined) return data;
  if (data && data.access_token) {
    const user = data.user
      ? {
          ...data.user,
          roles: data.user.roles || (data.user.role ? [data.user.role] : ['Researcher']),
          profile: data.user.profile || { full_name: data.user.name || data.user.email },
        }
      : null;
    return {
      success: true,
      data: {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        user,
      },
      ...data,
    };
  }
  return data;
}

function normalizeMeResponse(data) {
  if (data && data.success !== undefined) return data;
  if (data && data.id) {
    return {
      success: true,
      data: {
        user: {
          ...data,
          roles: data.roles || (data.role ? [data.role] : ['Researcher']),
          profile: data.profile || { full_name: data.name || data.email },
        },
      },
    };
  }
  return data;
}

export const api = {
  // Authentication
  register: async (body) => {
    const payload = {
      name: body.name || body.full_name || body.email?.split('@')[0] || 'User',
      email: body.email,
      password: body.password,
    };
    const res = await request('/auth/register', { method: 'POST', body: JSON.stringify(payload) });
    return normalizeAuthResponse(res);
  },
  login: async (body) => {
    const res = await request('/auth/login', { method: 'POST', body: JSON.stringify(body) });
    return normalizeAuthResponse(res);
  },
  demoLogin: async () => {
    const res = await request('/auth/demo-login', { method: 'POST' });
    return normalizeAuthResponse(res);
  },
  logout: () => request('/auth/logout', { method: 'POST' }),
  getMe: async () => {
    const res = await request('/auth/me', { method: 'GET' });
    return normalizeMeResponse(res);
  },
  forgotPassword: (email) => request('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  verifyOtp: (email, otp_code) => request('/auth/verify-otp', { method: 'POST', body: JSON.stringify({ email, otp_code }) }),
  resetPassword: (body) => request('/auth/reset-password', { method: 'POST', body: JSON.stringify(body) }),

  // User Profile
  getProfile: () => request('/users/profile', { method: 'GET' }),
  updateProfile: (body) => request('/users/profile', { method: 'PUT', body: JSON.stringify(body) }),
  uploadProfileImage: (formData) => request('/users/profile-image', { method: 'POST', body: formData }),
  changePassword: (body) => request('/users/change-password', { method: 'PUT', body: JSON.stringify(body) }),

  // Admin Dashboard
  getActivityLogs: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/admin/logs/activity?${query}`, { method: 'GET' });
  },
  getLoginHistory: (limit = 100) => request(`/admin/logs/logins?limit=${limit}`, { method: 'GET' }),
  getRoles: () => request('/admin/roles', { method: 'GET' }),
  getUsers: () => request('/admin/users', { method: 'GET' }),
  assignRole: (userId, role_name) => request(`/admin/users/${userId}/role`, { method: 'PUT', body: JSON.stringify({ role_name }) }),
  deleteUser: (userId) => request(`/admin/users/${userId}`, { method: 'DELETE' }),
};
