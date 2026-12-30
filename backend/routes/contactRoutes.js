const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const ctrl = require('../controllers/contactController');
const { protect, authorize } = require('../middleware/auth');

const contactLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 });

router.post('/', contactLimiter, ctrl.submitContact);
router.get('/', protect, authorize('admin'), ctrl.listContactMessages);
router.put('/:id', protect, authorize('admin'), ctrl.updateContactStatus);
router.delete('/:id', protect, authorize('admin'), ctrl.deleteContactMessage);

module.exports = router;
