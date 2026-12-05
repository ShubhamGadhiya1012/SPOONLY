import api from './api';
import { TOKEN_KEY } from '../utils/constants';

const authService = {
  async login(email, password) {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem(TOKEN_KEY, data.data.token);
    return data.data.admin;
  },
  async me() {
    const { data } = await api.get('/auth/me');
    return data.data;
  },
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }).then((r) => r.data),
  resetPassword: (token, password) => api.post('/auth/reset-password', { token, password }).then((r) => r.data),
  hasToken: () => Boolean(localStorage.getItem(TOKEN_KEY)),
  logout() {
    localStorage.removeItem(TOKEN_KEY);
  },
};

export default authService;
