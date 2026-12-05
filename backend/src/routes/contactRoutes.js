const router = require('express').Router();
const c = require('../controllers/contactController');
const { protect } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validationMiddleware');
const { contactRules } = require('../validators/contactValidator');

router.post('/', contactRules, validate, c.create); // public
router.get('/', protect, c.list);
router.get('/:idOrSlug', protect, c.get);
router.put('/:id', protect, c.update);
router.delete('/:id', protect, c.remove);

module.exports = router;
