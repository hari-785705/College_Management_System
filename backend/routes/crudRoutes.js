const express = require('express');
const { protect, optionalAuth } = require('../middleware/auth');
const validate = require('../middleware/validate');

/**
 * Builds a standard REST router. Reads can be public (publicRead) or protected;
 * create / update / delete always require an authenticated admin.
 */
module.exports = (controller, { publicRead = false, rules = [] } = {}) => {
  const router = express.Router();
  const read = publicRead ? [optionalAuth] : [protect];

  router.get('/', ...read, controller.list);
  router.get('/:id', ...read, controller.get);
  router.post('/', protect, ...rules, validate, controller.create);
  router.put('/:id', protect, ...rules, validate, controller.update);
  router.delete('/:id', protect, controller.remove);
  return router;
};
