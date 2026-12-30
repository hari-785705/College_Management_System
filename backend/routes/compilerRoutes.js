const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const ctrl = require('../controllers/compilerController');

const compilerLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 50,
  message: { success: false, message: 'Too many code executions. Please wait a minute before trying again.' },
});

router.get('/status', ctrl.getCompilerStatus);
router.post('/run', compilerLimiter, ctrl.runCode);

module.exports = router;
