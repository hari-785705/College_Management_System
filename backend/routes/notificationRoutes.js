const router = require('express').Router();
const ctrl = require('../controllers/notificationController');
const { protect, authorize } = require('../middleware/auth');

router.get('/me', protect, ctrl.listMyNotifications);
router.put('/read-all', protect, ctrl.markAllAsRead);
router.put('/:id/read', protect, ctrl.markAsRead);
router.get('/history', protect, authorize('admin'), ctrl.listAllHistory);
router.post('/send', protect, authorize('admin'), ctrl.sendCustomNotification);

module.exports = router;
