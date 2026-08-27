const emailService = require('../services/emailService');
const { addEmailJob } = require('../queues/emailQueue');

/**
 * GET /api/emails
 */
async function getEmails(req, res, next) {
  try {
    const { folder, search, unreadOnly, priority, category, page, limit } = req.query;
    const result = await emailService.getEmailThreads(req.userId, {
      folder,
      search,
      unreadOnly,
      priority,
      category,
      page,
      limit,
    });

    return res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/emails/threads/:threadId
 */
async function getThread(req, res, next) {
  try {
    const { threadId } = req.params;
    const messages = await emailService.getThreadMessages(req.userId, threadId);

    return res.json({ success: true, data: { threadId, messages } });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/emails/:messageId
 */
async function getMessage(req, res, next) {
  try {
    const { messageId } = req.params;
    const message = await emailService.getMessageById(req.userId, messageId);

    if (!message) {
      return res.status(404).json({
        success: false,
        error: { code: 'EMAIL_NOT_FOUND', message: 'Message not found' },
      });
    }

    return res.json({ success: true, data: message });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/emails/send
 */
async function sendEmail(req, res, next) {
  try {
    const { to, cc, bcc, subject, bodyHtml, bodyText, threadId, inReplyTo, references } = req.body;

    const result = await emailService.sendEmail(req.userId, {
      to,
      cc,
      bcc,
      subject,
      bodyHtml,
      bodyText,
      threadId,
      inReplyTo,
      references,
    });

    return res.status(201).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/emails/:messageId/status
 */
async function updateEmailStatus(req, res, next) {
  try {
    const { messageId } = req.params;
    const updates = req.body;

    const updatedEmail = await emailService.updateEmailStatus(req.userId, messageId, updates);

    return res.json({ success: true, data: updatedEmail });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/emails/sync
 */
async function triggerSync(req, res, next) {
  try {
    await addEmailJob('sync-emails', { userId: req.userId });

    return res.json({
      success: true,
      message: 'Email synchronization triggered successfully',
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getEmails,
  getThread,
  getMessage,
  sendEmail,
  updateEmailStatus,
  triggerSync,
};
