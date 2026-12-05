const authService = require('../services/authService');
const Admin = require('../models/Admin');
const { success, error } = require('../utils/responseHandler');

exports.login = async (req, res, next) => {
  try {
    const result = await authService.login(req.body.email, req.body.password);
    if (!result) return error(res, 'Invalid email or password', 401);
    return success(res, result, 'Login successful');
  } catch (e) {
    next(e);
  }
};

exports.me = async (req, res, next) => {
  try {
    const admin = await Admin.findById(req.admin.id);
    if (!admin) return error(res, 'Admin not found', 401);
    return success(res, admin);
  } catch (e) {
    next(e);
  }
};

exports.forgotPassword = async (req, res, next) => {
  try {
    await authService.forgotPassword(req.body.email);
    return success(res, null, 'If this email is registered, a reset link has been sent.');
  } catch (e) {
    next(e);
  }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const ok = await authService.resetPassword(req.body.token, req.body.password);
    if (!ok) return error(res, 'Reset link is invalid or has expired.', 400);
    return success(res, null, 'Password updated. You can login now.');
  } catch (e) {
    next(e);
  }
};
