const crypto = require('crypto');
const Admin = require('../models/Admin');
const { comparePassword, hashPassword } = require('../helpers/passwordHelper');
const { signToken } = require('../helpers/tokenHelper');
const { sendMail } = require('./emailService');
const { adminUrl } = require('../config/environment');

const sha256 = (v) => crypto.createHash('sha256').update(v).digest('hex');

exports.login = async (email, password) => {
  const admin = await Admin.findByEmail(email);
  if (!admin) return null;
  const ok = await comparePassword(password, admin.password);
  if (!ok) return null;
  const token = signToken({ id: admin.id, email: admin.email });
  return { token, admin: { id: admin.id, name: admin.name, email: admin.email } };
};

exports.forgotPassword = async (email) => {
  const admin = await Admin.findByEmail(email);
  if (!admin) return; // do not reveal if the email exists
  const raw = crypto.randomBytes(32).toString('hex');
  await Admin.setResetToken(admin.id, sha256(raw));
  const link = `${adminUrl}/reset-password?token=${raw}`;
  await sendMail({
    to: admin.email,
    subject: 'Reset your Spoonly admin password',
    text: `Click this link to set a new password (valid for 1 hour):\n${link}`,
    html: `<p>Click the link below to set a new password (valid for 1 hour):</p><p><a href="${link}">${link}</a></p>`,
  });
};

exports.resetPassword = async (token, password) => {
  const admin = await Admin.findByResetToken(sha256(token));
  if (!admin) return false;
  await Admin.updatePassword(admin.id, await hashPassword(password));
  return true;
};
