const router = require('express').Router();
const ctrl = require('../controllers/departmentController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', ctrl.listDepartments);
router.get('/:id', ctrl.getDepartment);
router.post('/', protect, authorize('admin'), ctrl.createDepartment);
router.put('/:id', protect, authorize('admin'), ctrl.updateDepartment);
router.delete('/:id', protect, authorize('admin'), ctrl.deleteDepartment);

module.exports = router;
