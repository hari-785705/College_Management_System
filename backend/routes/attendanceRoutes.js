const express = require('express');
const { body } = require('express-validator');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const c = require('../controllers/attendanceController');

const router = express.Router();
router.use(protect);

const saveRules = [
  body('department').isMongoId().withMessage('A valid department is required'),
  body('year').isInt({ min: 1, max: 4 }).withMessage('Year must be between 1 and 4').toInt(),
  body('semester').isInt({ min: 1, max: 8 }).withMessage('Semester must be between 1 and 8').toInt(),
  body('subject').trim().notEmpty().withMessage('Subject is required'),
  body('date').isISO8601().withMessage('A valid date is required'),
  body('records').isArray({ min: 1 }).withMessage('Attendance records are required'),
  body('records.*.student').isMongoId().withMessage('Invalid student in records'),
  body('records.*.status').isIn(['Present', 'Absent']).withMessage('Status must be Present or Absent'),
];

router.get('/', c.listAttendance);
router.get('/session', c.getSession);
router.get('/report', c.report);
router.post('/', saveRules, validate, c.saveAttendance);
router.delete('/:id', c.deleteAttendance);

module.exports = router;
