const express = require('express');
const { body } = require('express-validator');
const { summarize, reply, classify, rewrite } = require('../controllers/aiController');
const { requireAuth } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(requireAuth);

router.post('/summarize', summarize);

router.post(
  '/reply',
  [
    body('tone').optional().isIn(['professional', 'friendly', 'formal', 'concise']),
  ],
  validate,
  reply
);

router.post(
  '/classify',
  [
    body('subject').optional().isString(),
    body('body').optional().isString(),
  ],
  validate,
  classify
);

router.post(
  '/rewrite',
  [
    body('text').notEmpty().withMessage('Text is required to rewrite'),
    body('tone').optional().isIn(['professional', 'friendly', 'formal', 'concise']),
  ],
  validate,
  rewrite
);

module.exports = router;
