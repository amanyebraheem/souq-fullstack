import axios from 'axios';

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '');

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

function readStoredToken() {
  if (typeof window === 'undefined') return '';

  const directKeys = ['souq_token', 'token', 'authToken', 'auth_token'];
  for (const key of directKeys) {
    const val = localStorage.getItem(key);
    if (val && val !== 'undefined' && val !== 'null') {
      return val.replace(/^Bearer\s+/i, '').trim();
    }
  }

  const rawUser = localStorage.getItem('souq_user');
  if (rawUser) {
    try {
      const parsed = JSON.parse(rawUser);
      const nestedToken = parsed?.token || parsed?.accessToken || '';
      if (nestedToken && nestedToken !== 'undefined' && nestedToken !== 'null') {
        return String(nestedToken).replace(/^Bearer\s+/i, '').trim();
      }
    } catch {
      // تجاهل خطأ تحليل JSON
    }
  }

  return '';
}

api.interceptors.request.use(
  (config) => {
    const token = readStoredToken();
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
