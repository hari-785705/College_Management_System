const express = require('express');
const { protect } = require('../middleware/auth');
const c = require('../controllers/dashboardController');

const router = express.Router();
router.get('/public', c.publicStats);
router.get('/stats', protect, c.stats);

module.exports = router;
