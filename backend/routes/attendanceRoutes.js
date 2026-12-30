const router = require('express').Router();
const ctrl = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/auth');

router.get('/public-stats', ctrl.getPublicStats);
router.get('/roster', protect, authorize('admin', 'faculty'), ctrl.getRoster);
router.post('/mark', protect, authorize('admin', 'faculty'), ctrl.markAttendance);
router.get('/history', protect, authorize('admin', 'faculty'), ctrl.getHistory);
router.get('/report', protect, authorize('admin', 'faculty'), ctrl.getReport);
router.get('/report/pdf', protect, authorize('admin', 'faculty'), ctrl.downloadAttendancePdf);
router.get('/me', protect, authorize('student'), ctrl.getMyAttendance);

module.exports = router;
