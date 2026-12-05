import api from './api';

const seoService = {
  get: () => api.get('/seo').then((r) => r.data.data),
  update: (data) => api.put('/seo', data).then((r) => r.data.data),
};

export default seoService;
