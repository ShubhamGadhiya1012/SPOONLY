const crud = require('../utils/crudFactory');
const Contact = require('../models/Contact');
const { success } = require('../utils/responseHandler');
const { sendContactNotification } = require('../services/emailService');

module.exports = {
  ...crud(Contact),
  // public: website contact form
  create: async (req, res, next) => {
    try {
      const { name, email, phone, subject, message } = req.body;
      const item = await Contact.create({ name, email, phone, subject, message, is_read: 0 });
      sendContactNotification(item).catch((e) => console.error('Mail error:', e.message));
      return success(res, { id: item.id }, 'Thank you! We will get back to you soon.', 201);
    } catch (e) {
      next(e);
    }
  },
};
