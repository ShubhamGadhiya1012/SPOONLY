const router = require('express').Router();
const c = require('../controllers/seoController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', c.get);
router.put('/', protect, c.update);

module.exports = router;
