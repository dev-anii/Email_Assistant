const aiService = require('../services/aiService');
const emailService = require('../services/emailService');
const EmailCache = require('../models/EmailCache');
const { logActivity } = require('../services/logService');

/**
 * POST /api/ai/summarize
 */
async function summarize(req, res, next) {
  const startTime = Date.now();
  try {
    const { threadId, messages } = req.body;

    let threadMessages = messages;
    if (!threadMessages && threadId) {
      threadMessages = await emailService.getThreadMessages(req.userId, threadId);
    }

    if (!threadMessages || threadMessages.length === 0) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_PAYLOAD', message: 'No messages provided to summarize' },
      });
    }

    const summaryResult = await aiService.summarizeThread(threadMessages);

    // Save metadata back to EmailCache thread if threadId exists
    if (threadId) {
      await EmailCache.updateMany(
        { userId: req.userId, threadId },
        {
          $set: {
            'aiMetadata.summary': summaryResult.summary,
            'aiMetadata.keyInsights': summaryResult.keyInsights || [],
            'aiMetadata.actionItems': summaryResult.actionItems || [],
            'aiMetadata.sentiment': summaryResult.sentiment || 'neutral',
          },
        }
      );
    }

    await logActivity({
      userId: req.userId,
      actionType: 'AI_SUMMARIZE',
      status: 'success',
      metadata: { threadId, provider: summaryResult._provider },
      durationMs: Date.now() - startTime,
    });

    return res.json({ success: true, data: summaryResult });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/ai/reply
 */
async function reply(req, res, next) {
  const startTime = Date.now();
  try {
    const { threadId, messages, prompt: userPrompt, tone = 'professional' } = req.body;

    let threadMessages = messages;
    if (!threadMessages && threadId) {
      threadMessages = await emailService.getThreadMessages(req.userId, threadId);
    }

    const draftResult = await aiService.generateReply({
      threadMessages,
      userPrompt,
      tone,
      userProfile: req.user,
    });

    await logActivity({
      userId: req.userId,
      actionType: 'AI_REPLY',
      status: 'success',
      metadata: { threadId, tone, provider: draftResult._provider },
      durationMs: Date.now() - startTime,
    });

    return res.json({ success: true, data: draftResult });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/ai/classify
 */
async function classify(req, res, next) {
  const startTime = Date.now();
  try {
    const { subject, body, from } = req.body;

    const classification = await aiService.classifyEmail({
      subject,
      body,
      from,
    });

    await logActivity({
      userId: req.userId,
      actionType: 'AI_CLASSIFY',
      status: 'success',
      metadata: { priority: classification.priority, category: classification.category, provider: classification._provider },
      durationMs: Date.now() - startTime,
    });

    return res.json({ success: true, data: classification });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/ai/rewrite
 */
async function rewrite(req, res, next) {
  const startTime = Date.now();
  try {
    const { text, instruction, tone } = req.body;

    if (!text) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_PAYLOAD', message: 'Text is required to rewrite' },
      });
    }

    const result = await aiService.rewriteText({ text, instruction, tone });

    await logActivity({
      userId: req.userId,
      actionType: 'AI_REWRITE',
      status: 'success',
      metadata: { tone, provider: result._provider },
      durationMs: Date.now() - startTime,
    });

    return res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  summarize,
  reply,
  classify,
  rewrite,
};
