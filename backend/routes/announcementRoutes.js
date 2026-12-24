const { body } = require('express-validator');
const controller = require('../controllers/announcementController');
const crudRoutes = require('./crudRoutes');

const rules = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('message').trim().notEmpty().withMessage('Message is required'),
  body('type').optional().isIn(['announcement', 'event']).withMessage('Type must be announcement or event'),
];

module.exports = crudRoutes(controller, { publicRead: true, rules });
