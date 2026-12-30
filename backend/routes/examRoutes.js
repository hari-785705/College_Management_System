const router = require('express').Router();
const ctrl = require('../controllers/examController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, ctrl.listExams);
router.post('/', protect, authorize('admin'), ctrl.createExam);
router.put('/:id', protect, authorize('admin'), ctrl.updateExam);
router.delete('/:id', protect, authorize('admin'), ctrl.deleteExam);
router.post('/:id/publish', protect, authorize('admin'), ctrl.publishExam);
router.post('/results/marks', protect, authorize('admin', 'faculty'), ctrl.uploadResultMarks);
router.get('/results', protect, ctrl.listResults);

module.exports = router;
