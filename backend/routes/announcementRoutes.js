const router = require('express').Router();
const ctrl = require('../controllers/announcementController');
const { protect, authorize } = require('../middleware/auth');

router.get('/public', ctrl.listPublicAnnouncements);
router.get('/', protect, ctrl.listAnnouncements);
router.post('/', protect, authorize('admin', 'faculty'), ctrl.createAnnouncement);
router.put('/:id', protect, authorize('admin'), ctrl.updateAnnouncement);
router.delete('/:id', protect, authorize('admin'), ctrl.deleteAnnouncement);

module.exports = router;
