const { body } = require('express-validator');
const controller = require('../controllers/departmentController');
const crudRoutes = require('./crudRoutes');

const rules = [
  body('name').trim().notEmpty().withMessage('Department name is required'),
  body('code').trim().notEmpty().withMessage('Department code is required'),
];

module.exports = crudRoutes(controller, { publicRead: true, rules });
