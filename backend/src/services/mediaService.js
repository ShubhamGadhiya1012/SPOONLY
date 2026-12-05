const Media = require('../models/Media');
const { removeUploaded } = require('../utils/fileHandler');

exports.saveFiles = async (files = [], folder = 'general') => {
  const saved = [];
  for (const f of files) {
    saved.push(
      await Media.create({
        filename: f.filename,
        original_name: f.originalname,
        url: `/uploads/${folder}/${f.filename}`,
        mime_type: f.mimetype,
        size: f.size,
        folder,
      })
    );
  }
  return saved;
};

exports.deleteMedia = async (id) => {
  const item = await Media.findById(id);
  if (!item) return false;
  await Media.remove(id);
  removeUploaded(item.url);
  return true;
};
