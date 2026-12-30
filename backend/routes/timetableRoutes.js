const router = require('express').Router();
const ctrl = require('../controllers/timetableController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, ctrl.listTimetable);
router.post('/', protect, authorize('admin'), ctrl.createSlot);
router.put('/:id', protect, authorize('admin'), ctrl.updateSlot);
router.delete('/:id', protect, authorize('admin'), ctrl.deleteSlot);

module.exports = router;
