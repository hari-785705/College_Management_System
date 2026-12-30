const router = require('express').Router();
const ctrl = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/auth');
const { uploadPhoto } = require('../middleware/upload');

router.get('/public', ctrl.listPublicStudents);
router.get('/', protect, authorize('admin', 'faculty'), ctrl.listStudents);
router.get('/:id', protect, ctrl.getStudent);
router.post('/', protect, authorize('admin'), uploadPhoto.single('photo'), ctrl.createStudent);
router.put('/:id', protect, authorize('admin', 'student'), uploadPhoto.single('photo'), ctrl.updateStudent);
router.delete('/:id', protect, authorize('admin'), ctrl.deleteStudent);

module.exports = router;
