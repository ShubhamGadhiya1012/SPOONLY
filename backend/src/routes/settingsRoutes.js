const router = require('express').Router();
const c = require('../controllers/settingsController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', c.get); // public (website needs site name, contact info ...)
router.put('/', protect, c.update);

module.exports = router;
