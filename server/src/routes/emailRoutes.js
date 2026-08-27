const express = require('express');
const { body, query } = require('express-validator');
const {
  getEmails,
  getThread,
  getMessage,
  sendEmail,
  updateEmailStatus,
  triggerSync,
} = require('../controllers/emailController');
const { requireAuth } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(requireAuth);

router.get('/', getEmails);
router.get('/threads/:threadId', getThread);
router.get('/:messageId', getMessage);

router.post(
  '/send',
  [
    body('to').notEmpty().withMessage('Recipient (to) is required'),
    body('subject').optional().isString(),
  ],
  validate,
  sendEmail
);

router.patch('/:messageId/status', updateEmailStatus);
router.post('/sync', triggerSync);

module.exports = router;
