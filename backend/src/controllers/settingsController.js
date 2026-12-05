const Setting = require('../models/Setting');
const { success } = require('../utils/responseHandler');

exports.get = async (req, res, next) => {
  try {
    return success(res, await Setting.getAll());
  } catch (e) {
    next(e);
  }
};

exports.update = async (req, res, next) => {
  try {
    await Setting.setMany(req.body);
    return success(res, await Setting.getAll(), 'Settings saved');
  } catch (e) {
    next(e);
  }
};
