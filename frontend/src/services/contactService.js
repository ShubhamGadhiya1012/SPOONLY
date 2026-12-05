import api from './api';

const contactService = {
  send: (payload) => api.post('/contacts', payload).then((r) => r.data),
};

export default contactService;
