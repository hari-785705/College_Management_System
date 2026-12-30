const router = require('express').Router();
const ctrl = require('../controllers/facultyController');
const { protect, authorize } = require('../middleware/auth');
const { uploadPhoto } = require('../middleware/upload');

router.get('/public', ctrl.listPublicFaculty);
router.get('/', protect, authorize('admin', 'faculty', 'student'), ctrl.listFaculty);
router.get('/:id', protect, authorize('admin', 'faculty'), ctrl.getFaculty);
router.post('/', protect, authorize('admin'), uploadPhoto.single('photo'), ctrl.createFaculty);
router.put('/:id', protect, authorize('admin', 'faculty'), uploadPhoto.single('photo'), ctrl.updateFaculty);
router.delete('/:id', protect, authorize('admin'), ctrl.deleteFaculty);

module.exports = router;
