const router = require('express').Router();
const ctrl = require('../controllers/dashboardController');
const { protect, authorize } = require('../middleware/auth');

router.get('/public', ctrl.getPublicStats);
router.get('/admin', protect, authorize('admin'), ctrl.getAdminDashboard);
router.get('/faculty', protect, authorize('faculty'), ctrl.getFacultyDashboard);
router.get('/student', protect, authorize('student'), ctrl.getStudentDashboard);

module.exports = router;
