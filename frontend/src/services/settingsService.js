import api from './api';

// Site wide content: settings, menus, testimonials, team, CMS pages
const settingsService = {
  getSettings: () => api.get('/settings').then((r) => r.data.data),
  getMenus: () => api.get('/menus', { params: { limit: 100 } }).then((r) => r.data.data),
  getTestimonials: () => api.get('/testimonials', { params: { limit: 12 } }).then((r) => r.data.data),
  getItemDetails: () => api.get('/item-details', { params: { limit: 12 } }).then((r) => r.data.data),
  getCertifications: () => api.get('/certifications', { params: { limit: 24 } }).then((r) => r.data.data),
  getPage: (slug) => api.get(`/pages/${slug}`).then((r) => r.data.data),
};

export default settingsService;
