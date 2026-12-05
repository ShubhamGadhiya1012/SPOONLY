import api, { createCrudService } from './api';

const crud = createCrudService('/media');

const mediaService = {
  list: crud.list,
  remove: crud.remove,
  async upload(files, folder = 'general') {
    const fd = new FormData();
    [...files].forEach((f) => fd.append('files', f));
    const res = await api.post('/media/upload', fd, { params: { folder } });
    return res.data.data; // array of saved media rows
  },
};

export default mediaService;
