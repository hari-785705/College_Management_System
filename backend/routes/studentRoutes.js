const { body } = require('express-validator');
const controller = require('../controllers/studentController');
const crudRoutes = require('./crudRoutes');

const rules = [
  body('studentId').trim().notEmpty().withMessage('Student ID is required'),
  body('fullName').trim().isLength({ min: 2 }).withMessage('Full name is required'),
  body('rollNumber').trim().notEmpty().withMessage('Roll number is required'),
  body('email').trim().isEmail().withMessage('A valid email is required'),
  body('mobile').trim().matches(/^[0-9]{10}$/).withMessage('Mobile number must be 10 digits'),
  body('gender').isIn(['Male', 'Female', 'Other']).withMessage('Gender must be Male, Female or Other'),
  body('dob').isISO8601().withMessage('A valid date of birth is required'),
  body('department').isMongoId().withMessage('A valid department is required'),
  body('year').isInt({ min: 1, max: 4 }).withMessage('Year must be between 1 and 4').toInt(),
  body('semester').isInt({ min: 1, max: 8 }).withMessage('Semester must be between 1 and 8').toInt(),
  body('address').trim().notEmpty().withMessage('Address is required'),
];

module.exports = crudRoutes(controller, { rules });
