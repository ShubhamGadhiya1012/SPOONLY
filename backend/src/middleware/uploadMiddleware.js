const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { uploadsRoot, folders } = require('../utils/fileHandler');

const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'image/avif', 'application/pdf'];

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const folder = folders.includes(req.query.folder) ? req.query.folder : 'general';
    req.uploadFolder = folder;
    const dir = path.join(uploadsRoot, folder);
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 }, // 25 MB: catalogue PDFs are large, images stay small anyway
  fileFilter: (req, file, cb) => {
    if (allowed.includes(file.mimetype)) return cb(null, true);
    const err = new Error('Only images (jpg, png, webp, gif, svg, avif) and PDF files are allowed.');
    err.status = 400;
    return cb(err);
  },
});

module.exports = upload;
