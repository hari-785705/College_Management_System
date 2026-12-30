const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const auth = require('../controllers/authController');
const { protect, authorize } = require('../middleware/auth');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  message: { success: false, message: 'Too many authentication attempts. Please try again later.' },
});

router.get('/setup-status', auth.getSetupStatus);
router.post('/admin/register', authLimiter, auth.registerAdmin);
router.post('/login', authLimiter, auth.login);
router.post('/logout', auth.logout);
router.get('/me', protect, auth.getMe);
router.put('/change-password', protect, auth.changePassword);
router.post('/forgot-password', authLimiter, auth.forgotPassword);
router.post('/reset-password', authLimiter, auth.resetPassword);
router.post('/admin/invites', protect, authorize('admin'), auth.createAdminInvite);
router.get('/admin/invites', protect, authorize('admin'), auth.listAdminInvites);

module.exports = router;
