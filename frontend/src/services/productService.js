import api from './api';

const productService = {
  getAll: (params) => api.get('/products', { params }).then((r) => r.data), // { data, meta }
  getBySlug: (slug) => api.get(`/products/${slug}`).then((r) => r.data.data),
  getRelated: (slug) => api.get(`/products/${slug}/related`).then((r) => r.data.data),
  getCategories: () => api.get('/categories', { params: { limit: 100 } }).then((r) => r.data.data),
};

export default productService;
