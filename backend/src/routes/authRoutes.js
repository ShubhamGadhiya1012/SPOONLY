const router = require('express').Router();
const c = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validationMiddleware');
const { loginRules, forgotRules, resetRules } = require('../validators/authValidator');

router.post('/login', loginRules, validate, c.login);
router.get('/me', protect, c.me);
router.post('/forgot-password', forgotRules, validate, c.forgotPassword);
router.post('/reset-password', resetRules, validate, c.resetPassword);

module.exports = router;
