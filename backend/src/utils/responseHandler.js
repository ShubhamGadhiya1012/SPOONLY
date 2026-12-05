exports.success = (res, data = null, message = 'OK', status = 200, meta) =>
  res.status(status).json({ success: true, message, data, ...(meta ? { meta } : {}) });

exports.error = (res, message = 'Something went wrong', status = 500, errors) =>
  res.status(status).json({ success: false, message, ...(errors ? { errors } : {}) });
