import axios from 'axios';
import { API_URL, TOKEN_KEY } from '../utils/constants';

const api = axios.create({ baseURL: API_URL, timeout: 20000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const url = err.config?.url || '';
    if (err.response?.status === 401 && !url.includes('/auth/')) {
      localStorage.removeItem(TOKEN_KEY);
      const login = `${import.meta.env.BASE_URL}login`; // /login locally, /admin/login on the live site
      if (!window.location.pathname.startsWith(login)) window.location.href = login;
    }
    return Promise.reject(err);
  }
);

export const getErrorMessage = (e) => {
  if (e?.response?.data?.message) return e.response.data.message;
  if (e?.code === 'ERR_NETWORK') return 'Cannot reach the server. Is the backend running on port 5000?';
  return e?.message || 'Something went wrong';
};

// list() returns { data, meta }, the others return the record itself
export const createCrudService = (path) => ({
  list: (params) => api.get(path, { params }).then((r) => r.data),
  get: (id) => api.get(`${path}/${id}`).then((r) => r.data.data),
  create: (body) => api.post(path, body).then((r) => r.data.data),
  update: (id, body) => api.put(`${path}/${id}`, body).then((r) => r.data.data),
  remove: (id) => api.delete(`${path}/${id}`).then((r) => r.data),
});

export default api;
