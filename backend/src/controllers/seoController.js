const Setting = require('../models/Setting');
const { success } = require('../utils/responseHandler');

// SEO values are stored as settings with keys starting with "seo_"
exports.get = async (req, res, next) => {
  try {
    return success(res, await Setting.getAll('seo_'));
  } catch (e) {
    next(e);
  }
};

exports.update = async (req, res, next) => {
  try {
    const only = {};
    Object.entries(req.body || {}).forEach(([k, v]) => {
      if (k.startsWith('seo_')) only[k] = v;
    });
    await Setting.setMany(only);
    return success(res, await Setting.getAll('seo_'), 'SEO settings saved');
  } catch (e) {
    next(e);
  }
};
