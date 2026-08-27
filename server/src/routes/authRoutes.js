const express = require('express');
const { body } = require('express-validator');
const {
  startGoogleAuth,
  googleCallback,
  loginDemo,
  getMe,
  updatePreferences,
  logout,
} = require('../controllers/authController');
const { requireAuth } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/google/start', startGoogleAuth);
router.get('/google/callback', googleCallback);
router.post('/demo', loginDemo);
router.get('/me', requireAuth, getMe);
router.patch(
  '/preferences',
  requireAuth,
  [
    body('defaultTone').optional().isIn(['professional', 'friendly', 'formal', 'concise']),
    body('aiProvider').optional().isIn(['openrouter', 'gemini', 'auto']),
  ],
  validate,
  updatePreferences
);
router.post('/logout', requireAuth, logout);

module.exports = router;
