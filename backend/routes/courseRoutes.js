const router = require('express').Router();
const ctrl = require('../controllers/courseController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', ctrl.listCourses);
router.get('/:id', ctrl.getCourse);
router.post('/', protect, authorize('admin'), ctrl.createCourse);
router.put('/:id', protect, authorize('admin'), ctrl.updateCourse);
router.delete('/:id', protect, authorize('admin'), ctrl.deleteCourse);

module.exports = router;
