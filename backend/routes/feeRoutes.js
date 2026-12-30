const router = require('express').Router();
const ctrl = require('../controllers/feeController');
const { protect, authorize } = require('../middleware/auth');

router.get('/config', protect, ctrl.getConfig);
router.get('/', protect, authorize('admin', 'student'), ctrl.listFees);
router.post('/', protect, authorize('admin'), ctrl.createFee);
router.post('/bulk', protect, authorize('admin'), ctrl.bulkAssignFees);
router.post('/order', protect, authorize('admin', 'student'), ctrl.createPaymentOrder);
router.post('/verify', protect, authorize('admin', 'student'), ctrl.verifyPayment);
router.post('/offline-payment', protect, authorize('admin'), ctrl.recordOfflinePayment);
router.get('/payments', protect, authorize('admin', 'student'), ctrl.listPayments);
router.post('/:id/remind', protect, authorize('admin'), ctrl.sendFeeReminder);
router.post('/payments/:id/refund', protect, authorize('admin'), ctrl.refundPayment);

module.exports = router;
