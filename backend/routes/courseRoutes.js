const { body } = require('express-validator');
const controller = require('../controllers/courseController');
const crudRoutes = require('./crudRoutes');

const rules = [
  body('name').trim().notEmpty().withMessage('Course name is required'),
  body('code').trim().notEmpty().withMessage('Course code is required'),
  body('department').isMongoId().withMessage('A valid department is required'),
  body('duration').trim().notEmpty().withMessage('Duration is required'),
  body('eligibility').trim().notEmpty().withMessage('Eligibility is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('availableSeats').isInt({ min: 0 }).withMessage('Available seats must be 0 or more').toInt(),
];

module.exports = crudRoutes(controller, { publicRead: true, rules });
