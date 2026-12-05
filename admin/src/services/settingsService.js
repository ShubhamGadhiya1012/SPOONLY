import api from './api';

const settingsService = {
  get: () => api.get('/settings').then((r) => r.data.data),
  update: (data) => api.put('/settings', data).then((r) => r.data.data),
};

export default settingsService;
