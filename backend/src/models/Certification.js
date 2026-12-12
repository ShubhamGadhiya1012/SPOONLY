const BaseModel = require('./BaseModel');

// Certificates shown on the home page above "Our reach" (Admin -> Certifications)
module.exports = new BaseModel('certifications', ['name', 'subtitle', 'image', 'sort_order', 'status'], {
  searchFields: ['name', 'subtitle'],
  orderBy: 'certifications.sort_order ASC, certifications.id ASC',
});
