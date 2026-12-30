const router = require('express').Router();
const ctrl = require('../controllers/idCardController');
const { protect, authorize } = require('../middleware/auth');

router.get('/verify/:token', ctrl.verifyIdCard);
router.get('/me', protect, authorize('student'), ctrl.getMyIdCard);
router.get('/', protect, authorize('admin'), ctrl.listIdCards);
router.post('/generate/:studentId', protect, authorize('admin'), ctrl.generateSingle);
router.post('/bulk-generate', protect, authorize('admin'), ctrl.generateBulk);

module.exports = router;
