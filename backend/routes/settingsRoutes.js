const router = require('express').Router();
const ctrl = require('../controllers/settingsController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, authorize('admin'), ctrl.getSettings);
router.put('/', protect, authorize('admin'), ctrl.updateSettings);
router.get('/audit-logs', protect, authorize('admin'), ctrl.getAuditLogs);

module.exports = router;
