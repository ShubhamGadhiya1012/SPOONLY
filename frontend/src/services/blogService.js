import api from './api';

const blogService = {
  getAll: (params) => api.get('/blogs', { params }).then((r) => r.data),
  getBySlug: (slug) => api.get(`/blogs/${slug}`).then((r) => r.data.data),
  getRelated: (slug) => api.get(`/blogs/${slug}/related`).then((r) => r.data.data),
};

export default blogService;
