const fs = require('fs');
const path = require('path');

const uploadsRoot = path.join(__dirname, '../../uploads');
const folders = ['products', 'blogs', 'pages', 'team', 'general', 'catalog', 'certifications', 'items'];

// url looks like /uploads/products/abc.jpg
function removeUploaded(url) {
  if (!url || !url.startsWith('/uploads/')) return;
  const filePath = path.join(uploadsRoot, url.replace('/uploads/', ''));
  if (!filePath.startsWith(uploadsRoot)) return; // safety
  fs.unlink(filePath, () => {});
}

module.exports = { uploadsRoot, folders, removeUploaded };
