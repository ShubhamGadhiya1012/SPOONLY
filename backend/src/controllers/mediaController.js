const crud = require('../utils/crudFactory');
const Media = require('../models/Media');
const mediaService = require('../services/mediaService');
const { success, error } = require('../utils/responseHandler');

module.exports = {
  ...crud(Media),
  upload: async (req, res, next) => {
    try {
      if (!req.files || !req.files.length) return error(res, 'Please choose at least one file', 400);
      const saved = await mediaService.saveFiles(req.files, req.uploadFolder || 'general');
      return success(res, saved, 'Uploaded successfully', 201);
    } catch (e) {
      next(e);
    }
  },
  remove: async (req, res, next) => {
    try {
      const ok = await mediaService.deleteMedia(req.params.id);
      if (!ok) return error(res, 'Not found', 404);
      return success(res, null, 'Deleted successfully');
    } catch (e) {
      next(e);
    }
  },
};
