const express = require('express');
const rateLimit = require('express-rate-limit');
const { body } = require('express-validator');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const c = require('../controllers/authController');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Please try again in a few minutes.' },
});

const strong = { minLength: 8, minLowercase: 1, minUppercase: 1, minNumbers: 1, minSymbols: 1 };
const strongMsg = 'Password must be 8+ characters with upper & lower case letters, a number and a symbol';

const registerRules = [
  body('name').trim().isLength({ min: 2 }).withMessage('Admin name is required'),
  body('username').trim().toLowerCase().matches(/^[a-z0-9_.]{3,30}$/).withMessage('Username must be 3-30 characters (letters, numbers, . or _)'),
  body('email').trim().toLowerCase().isEmail().withMessage('A valid email address is required'),
  body('mobile').trim().matches(/^[0-9]{10}$/).withMessage('Mobile number must be 10 digits'),
  body('password').isStrongPassword(strong).withMessage(strongMsg),
  body('confirmPassword').custom((v, { req }) => v === req.body.password).withMessage('Passwords do not match'),
  body('inviteCode').trim().notEmpty().withMessage('Invitation code is required'),
];

const loginRules = [
  body('email').trim().toLowerCase().isEmail().withMessage('A valid email address is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

const passwordRules = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isStrongPassword(strong).withMessage(strongMsg),
];

router.post('/register', authLimiter, registerRules, validate, c.register);
router.post('/login', authLimiter, loginRules, validate, c.login);
router.get('/me', protect, c.me);
router.put('/password', protect, passwordRules, validate, c.changePassword);
router.get('/admins', protect, authorize('superadmin'), c.listAdmins);
router.delete('/admins/:id', protect, authorize('superadmin'), c.deleteAdmin);

module.exports = router;
