const { body } = require('express-validator');
const controller = require('../controllers/facultyController');
const crudRoutes = require('./crudRoutes');

const rules = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').trim().isEmail().withMessage('A valid email is required'),
  body('mobile').trim().matches(/^[0-9]{10}$/).withMessage('Mobile number must be 10 digits'),
  body('department').isMongoId().withMessage('A valid department is required'),
  body('designation').trim().notEmpty().withMessage('Designation is required'),
];

module.exports = crudRoutes(controller, { publicRead: true, rules });
