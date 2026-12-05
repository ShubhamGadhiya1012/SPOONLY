const router = require('express').Router();
const c = require('../controllers/mediaController');
const upload = require('../middleware/uploadMiddleware');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, c.list);
router.post('/upload', protect, upload.array('files', 10), c.upload);
router.delete('/:id', protect, c.remove);

module.exports = router;
