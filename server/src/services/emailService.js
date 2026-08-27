const EmailCache = require('../models/EmailCache');
const Integration = require('../models/Integration');
const GmailIntegration = require('../integrations/gmailIntegration');
const { summarizeThread, classifyEmail } = require('./aiService');
const { logActivity } = require('./logService');
const { emitToUser } = require('../config/socket');
const { v4: uuidv4 } = require('uuid');

/**
 * Returns paginated email threads with rich filtering.
 */
async function getEmailThreads(userId, {
  folder = 'INBOX',
  search = '',
  unreadOnly = false,
  priority = '',
  category = '',
  page = 1,
  limit = 20,
} = {}) {
  const query = { userId };

  // Folder filtering
  if (folder.toUpperCase() === 'STARRED') {
    query.isStarred = true;
    query.isTrash = false;
  } else if (folder.toUpperCase() === 'TRASH') {
    query.isTrash = true;
  } else if (folder.toUpperCase() === 'SENT') {
    query.labels = 'SENT';
    query.isTrash = false;
  } else if (folder.toUpperCase() === 'DRAFTS') {
    query.labels = 'DRAFT';
    query.isTrash = false;
  } else if (folder.toUpperCase() === 'ARCHIVE') {
    query.isArchived = true;
    query.isTrash = false;
  } else {
    // Default INBOX
    query.labels = 'INBOX';
    query.isTrash = false;
    query.isArchived = false;
  }

  // Flags & AI filtering
  if (unreadOnly === true || unreadOnly === 'true') {
    query.isRead = false;
  }
  if (priority) {
    query['aiMetadata.priority'] = priority.toLowerCase();
  }
  if (category) {
    query['aiMetadata.category'] = category.toLowerCase();
  }

  // Full text or regex search
  if (search) {
    query.$or = [
      { subject: { $regex: search, $options: 'i' } },
      { snippet: { $regex: search, $options: 'i' } },
      { 'from.name': { $regex: search, $options: 'i' } },
      { 'from.address': { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);

  // Group by threadId to return distinct threads sorted by newest message
  const [messages, totalCount] = await Promise.all([
    EmailCache.find(query)
      .sort({ internalDate: -1 })
      .skip(skip)
      .limit(parseInt(limit, 10))
      .lean(),
    EmailCache.countDocuments(query),
  ]);

  return {
    threads: messages,
    pagination: {
      total: totalCount,
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      totalPages: Math.ceil(totalCount / parseInt(limit, 10)) || 1,
    },
  };
}

/**
 * Fetches all messages within a specific thread.
 */
async function getThreadMessages(userId, threadId) {
  const messages = await EmailCache.find({ userId, threadId })
    .sort({ internalDate: 1 })
    .lean();

  return messages;
}

/**
 * Fetches a single message by ID.
 */
async function getMessageById(userId, messageId) {
  return EmailCache.findOne({ userId, messageId }).lean();
}

/**
 * Updates status flags (read, starred, trash, archive).
 */
async function updateEmailStatus(userId, messageId, updates = {}) {
  const email = await EmailCache.findOne({ userId, messageId });
  if (!email) {
    throw new Error('Email message not found');
  }

  const { isRead, isStarred, isTrash, isArchived, labels } = updates;

  if (typeof isRead === 'boolean') email.isRead = isRead;
  if (typeof isStarred === 'boolean') email.isStarred = isStarred;
  if (typeof isTrash === 'boolean') email.isTrash = isTrash;
  if (typeof isArchived === 'boolean') email.isArchived = isArchived;
  if (Array.isArray(labels)) email.labels = labels;

  await email.save();

  // Try sync with Gmail if real integration
  try {
    const integration = await Integration.findOne({ userId, provider: 'gmail', status: 'connected' });
    if (integration && !integration.encryptedAccessToken.includes('mock')) {
      const gmail = new GmailIntegration(userId);
      if (typeof isRead === 'boolean') {
        await gmail.updateLabels(messageId, {
          addLabelIds: isRead ? [] : ['UNREAD'],
          removeLabelIds: isRead ? ['UNREAD'] : [],
        });
      }
      if (typeof isStarred === 'boolean') {
        await gmail.updateLabels(messageId, {
          addLabelIds: isStarred ? ['STARRED'] : [],
          removeLabelIds: isStarred ? [] : ['STARRED'],
        });
      }
      if (isTrash === true) {
        await gmail.trashMessage(messageId);
      } else if (isTrash === false) {
        await gmail.untrashMessage(messageId);
      }
    }
  } catch (err) {
    console.warn(`[EmailService] Gmail remote flag sync skipped: ${err.message}`);
  }

  await logActivity({
    userId,
    actionType: 'LABEL_UPDATE',
    status: 'success',
    metadata: { messageId, updates },
  });

  emitToUser(userId, 'email:updated', { messageId, threadId: email.threadId, updates });

  return email;
}

/**
 * Sends an email or in-thread reply.
 */
async function sendEmail(userId, { to, cc, bcc, subject, bodyHtml, bodyText, threadId, inReplyTo, references }) {
  const startTime = Date.now();
  let integration = await Integration.findOne({ userId, provider: 'gmail' });

  let sentMessageId = `sent_${Date.now()}_${uuidv4().substring(0, 8)}`;
  let result = { messageId: sentMessageId, threadId: threadId || `thread_${Date.now()}` };

  if (integration && integration.status === 'connected' && !integration.encryptedAccessToken.includes('mock')) {
    const gmail = new GmailIntegration(userId);
    const gmailRes = await gmail.sendEmail({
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
    sentMessageId = gmailRes.id || sentMessageId;
    result.messageId = sentMessageId;
    result.threadId = gmailRes.threadId || result.threadId;
  }

  // Parse recipient objects
  const toList = (Array.isArray(to) ? to : [to]).filter(Boolean).map((t) => ({ name: '', address: t }));
  const ccList = (Array.isArray(cc) ? cc : [cc]).filter(Boolean).map((c) => ({ name: '', address: c }));

  // Cache in EmailCache as SENT
  const cachedSent = await EmailCache.create({
    userId,
    threadId: result.threadId,
    messageId: sentMessageId,
    from: { name: 'You', address: integration?.emailAddress || 'me@emailai.local' },
    to: toList,
    cc: ccList,
    subject: subject || '(No Subject)',
    snippet: (bodyText || bodyHtml || '').substring(0, 120),
    bodyHtml: bodyHtml || `<p>${(bodyText || '').replace(/\n/g, '<br/>')}</p>`,
    bodyText: bodyText || (bodyHtml || '').replace(/<[^>]*>?/gm, ''),
    labels: ['SENT'],
    isRead: true,
    isStarred: false,
    isTrash: false,
    isArchived: false,
    internalDate: new Date(),
    aiMetadata: {
      priority: 'medium',
      category: 'work',
      actionItems: [],
      deadlines: [],
      summary: `Sent message: "${subject || 'Email'}"`,
    },
  });

  await logActivity({
    userId,
    actionType: 'SEND_EMAIL',
    status: 'success',
    metadata: { to, subject, threadId: result.threadId, messageId: sentMessageId },
    durationMs: Date.now() - startTime,
  });

  emitToUser(userId, 'email:sent', cachedSent);

  return cachedSent;
}

/**
 * Triggers a sync of emails from Gmail or populates rich mock seed data if demo.
 */
async function syncEmails(userId) {
  const startTime = Date.now();
  emitToUser(userId, 'sync:status', { status: 'in_progress', message: 'Syncing inbox with Gmail...' });

  const integration = await Integration.findOne({ userId, provider: 'gmail' });

  if (integration && integration.status === 'connected' && !integration.encryptedAccessToken.includes('mock')) {
    try {
      const gmail = new GmailIntegration(userId);
      const threadsRes = await gmail.fetchThreads({ maxResults: 20 });
      const threadsList = threadsRes.threads || [];

      let syncedCount = 0;
      for (const t of threadsList) {
        const fullThread = await gmail.fetchThreadDetails(t.id);
        const messages = fullThread.messages || [];

        for (const rawMsg of messages) {
          const parsed = gmail.parseGmailMessage(rawMsg);
          
          let existing = await EmailCache.findOne({ userId, messageId: parsed.messageId });
          if (!existing) {
            // Run AI classification
            const aiClass = await classifyEmail({
              subject: parsed.subject,
              body: parsed.bodyText || parsed.snippet,
              from: parsed.from,
            });

            parsed.userId = userId;
            parsed.aiMetadata = {
              priority: aiClass.priority || 'medium',
              category: aiClass.category || 'work',
              actionItems: [],
              deadlines: aiClass.detectedDeadlines || [],
              summary: '',
            };

            await EmailCache.create(parsed);
            syncedCount++;
          }
        }
      }

      integration.lastSyncedAt = new Date();
      await integration.save();

      await logActivity({
        userId,
        actionType: 'SYNC_EMAILS',
        status: 'success',
        metadata: { syncedCount, totalThreads: threadsList.length },
        durationMs: Date.now() - startTime,
      });

      emitToUser(userId, 'sync:status', { status: 'completed', syncedCount, timestamp: new Date() });
      return { syncedCount, status: 'completed' };
    } catch (err) {
      console.error(`[EmailService] Sync failed for user ${userId}:`, err.message);
      emitToUser(userId, 'sync:status', { status: 'error', message: err.message });
      throw err;
    }
  } else {
    // Seed or refresh demo emails
    await seedDemoEmails(userId);
    emitToUser(userId, 'sync:status', { status: 'completed', syncedCount: 6, timestamp: new Date() });
    return { syncedCount: 6, status: 'completed' };
  }
}

/**
 * Seeds rich sample data for immediate testing and demonstration.
 */
async function seedDemoEmails(userId) {
  const existingCount = await EmailCache.countDocuments({ userId });
  if (existingCount > 0) {
    return; // Already seeded
  }

  const sampleThreads = [
    {
      threadId: 'thread_prod_deploy_01',
      messageId: 'msg_deploy_alert_01',
      from: { name: 'DevOps Incident Alert', address: 'alerts@ops.cloudservice.internal' },
      to: [{ name: 'Alex Mercer', address: 'alex.mercer@company.com' }],
      subject: 'URGENT: Production API Gateway Latency Spike (>1200ms)',
      snippet: 'Automated Alert: Latency on /api/v1/checkout exceeded 1200ms threshold in us-east-1. Immediate investigation required.',
      bodyHtml: `<h3>🚨 High Priority Operational Alert</h3>
<p><strong>System:</strong> API Gateway (us-east-1)</p>
<p><strong>Issue:</strong> P99 latency breached SLA threshold (>1200ms) for the past 10 minutes.</p>
<p><strong>Impact:</strong> 4.2% failure rate on checkout transactions.</p>
<p>Please review active pod resource usage and roll back release <strong>v2.14.0</strong> if container restart limits are saturated.</p>`,
      bodyText: `High Priority Operational Alert\nSystem: API Gateway (us-east-1)\nIssue: P99 latency breached SLA threshold (>1200ms) for past 10 minutes.\nImpact: 4.2% failure rate on checkout transactions.\nPlease review pod resource usage and rollback release v2.14.0 if container limits are saturated.`,
      labels: ['INBOX', 'IMPORTANT'],
      isRead: false,
      isStarred: true,
      isTrash: false,
      isArchived: false,
      internalDate: new Date(Date.now() - 15 * 60 * 1000), // 15 mins ago
      aiMetadata: {
        priority: 'urgent',
        category: 'work',
        sentiment: 'urgent',
        summary: 'Critical alert regarding P99 latency breach (>1200ms) on checkout API in us-east-1 impacting 4.2% of transactions.',
        keyInsights: [
          'Latency exceeds SLA on us-east-1 gateway.',
          'Release v2.14.0 identified as potential regression cause.',
          'Action required immediately to mitigate checkout errors.',
        ],
        actionItems: [
          { task: 'Inspect Kubernetes pod memory consumption in us-east-1', completed: false, priority: 'high' },
          { task: 'Execute rollback to v2.13.9 if error rate does not stabilize', completed: false, priority: 'high' },
        ],
        deadlines: [new Date(Date.now() + 60 * 60 * 1000)],
      },
    },
    {
      threadId: 'thread_enterprise_contract_02',
      messageId: 'msg_contract_01',
      from: { name: 'Elena Rostova', address: 'elena.rostova@nexus-tech.io' },
      to: [{ name: 'Alex Mercer', address: 'alex.mercer@company.com' }],
      subject: 'Contract Renewal & Tier Upgrade: Nexus Tech Enterprise 2025',
      snippet: 'Hi Alex, attached is the revised Master Services Agreement with the requested volume discounts. Let us finalize before Friday.',
      bodyHtml: `<p>Hi Alex,</p>
<p>Following our sync yesterday, our legal and executive teams have reviewed your requested provisions. We have incorporated the <strong>15% annual commitment discount</strong> and included 24/7 dedicated support SLA in Appendix B.</p>
<p>Could you review the terms with your procurement team by <strong>Friday, March 14th</strong>? We would love to get signatures wrapped up before the end of the quarter.</p>
<p>Best regards,<br/><strong>Elena Rostova</strong><br/>VP of Partnerships | Nexus Tech</p>`,
      bodyText: `Hi Alex,\nFollowing our sync yesterday, our legal and executive teams reviewed your requested provisions. We incorporated the 15% annual commitment discount and included 24/7 dedicated support SLA in Appendix B.\nCould you review terms with procurement by Friday, March 14th? We would love to get signatures wrapped up before quarter end.\nBest regards,\nElena Rostova`,
      labels: ['INBOX'],
      isRead: false,
      isStarred: false,
      isTrash: false,
      isArchived: false,
      internalDate: new Date(Date.now() - 2 * 3600 * 1000), // 2 hours ago
      aiMetadata: {
        priority: 'high',
        category: 'work',
        sentiment: 'positive',
        summary: 'Elena from Nexus Tech delivered the updated MSA including the requested 15% discount and 24/7 SLA, requesting review before Friday.',
        keyInsights: [
          '15% volume discount approved by Nexus Tech.',
          'Dedicated support SLA added to Appendix B.',
          'Signature target is Friday before quarter-end closing.',
        ],
        actionItems: [
          { task: 'Forward revised MSA to internal procurement and legal', completed: false, priority: 'high' },
          { task: 'Confirm SLA metrics align with engineering expectations', completed: false, priority: 'medium' },
        ],
        deadlines: [new Date(Date.now() + 3 * 24 * 3600 * 1000)],
      },
    },
    {
      threadId: 'thread_design_review_03',
      messageId: 'msg_design_01',
      from: { name: 'Marcus Chen', address: 'marcus.design@company.com' },
      to: [{ name: 'Alex Mercer', address: 'alex.mercer@company.com' }],
      subject: 'Design System 3.0: Dark Mode & Motion Specs ready for feedback',
      snippet: 'Hey Alex! We just finished the Figma specs for the new glassmorphism components and mobile drawer interactions. Take a look!',
      bodyHtml: `<p>Hey Alex,</p>
<p>The design team just published the updated <strong>Design System 3.0</strong> components in Figma. We focused heavily on:</p>
<ul>
  <li>Sleek dark mode color tokens with HSL gradient accents</li>
  <li>Micro-animations for email thread transitions</li>
  <li>3-pane responsive layouts for tablet and mobile devices</li>
</ul>
<p>Let me know your thoughts when you have 10 minutes, or drop comments directly on the canvas!</p>
<p>Cheers,<br/>Marcus</p>`,
      bodyText: `Hey Alex,\nThe design team just published Design System 3.0 in Figma. Focused on sleek dark mode tokens, micro-animations, and responsive 3-pane layouts.\nLet me know your thoughts when you have 10 minutes!\nCheers,\nMarcus`,
      labels: ['INBOX'],
      isRead: true,
      isStarred: true,
      isTrash: false,
      isArchived: false,
      internalDate: new Date(Date.now() - 6 * 3600 * 1000),
      aiMetadata: {
        priority: 'medium',
        category: 'work',
        sentiment: 'positive',
        summary: 'Marcus shared the completed Figma specs for Design System 3.0, including dark mode tokens, micro-animations, and responsive layouts.',
        keyInsights: [
          'Design System 3.0 ready in Figma.',
          'Includes dark mode, micro-animations, and 3-pane responsiveness.',
        ],
        actionItems: [
          { task: 'Review Figma canvas and leave feedback on drawer interactions', completed: true, priority: 'medium' },
        ],
        deadlines: [],
      },
    },
    {
      threadId: 'thread_family_dinner_04',
      messageId: 'msg_personal_01',
      from: { name: 'Sarah Mercer', address: 'sarah.mercer@gmail.com' },
      to: [{ name: 'Alex Mercer', address: 'alex.mercer@company.com' }],
      subject: 'Family dinner this Sunday?',
      snippet: 'Hey Alex! Are you free for dinner at Mom and Dads place this Sunday around 6pm? Let me know so we can prep food.',
      bodyHtml: `<p>Hey Alex!</p>
<p>Are you free for dinner at Mom and Dad's place this <strong>Sunday around 6:00 PM</strong>? Dad is making his homemade lasagna and we would love to catch up on how your new project is going.</p>
<p>Let me know by tomorrow so we can grab enough groceries!</p>
<p>Love,<br/>Sarah</p>`,
      bodyText: `Hey Alex!\nAre you free for dinner at Mom and Dad's place this Sunday around 6:00 PM? Dad is making lasagna.\nLet me know by tomorrow so we can grab enough groceries!\nLove,\nSarah`,
      labels: ['INBOX'],
      isRead: true,
      isStarred: false,
      isTrash: false,
      isArchived: false,
      internalDate: new Date(Date.now() - 24 * 3600 * 1000),
      aiMetadata: {
        priority: 'medium',
        category: 'personal',
        sentiment: 'positive',
        summary: 'Sarah inviting to family dinner this Sunday at 6:00 PM, requested RSVP by tomorrow.',
        keyInsights: ['Sunday family dinner at 6:00 PM.', 'RSVP needed for grocery planning.'],
        actionItems: [
          { task: 'Reply to Sarah confirming availability for Sunday dinner', completed: false, priority: 'low' },
        ],
        deadlines: [new Date(Date.now() + 24 * 3600 * 1000)],
      },
    },
    {
      threadId: 'thread_promo_05',
      messageId: 'msg_promo_01',
      from: { name: 'CloudScale Weekly', address: 'newsletter@cloudscale-digest.com' },
      to: [{ name: 'Alex Mercer', address: 'alex.mercer@company.com' }],
      subject: '🚀 50% Off Annual Developer Tier + Next-Gen LLM Benchmarks',
      snippet: 'Special flash sale: Get 50% off your annual subscription. Plus: deep dive into Gemini 2.0 Flash vs Claude 3.5 Sonnet inference costs.',
      bodyHtml: `<p>Welcome to CloudScale Digest #142!</p>
<p>In this edition: Benchmarking modern LLM inference architectures, latency optimizations in Node.js, and a <strong>50% discount</strong> on all annual developer tiers.</p>
<p><a href="#">Click here to claim promo code SCALENOW50</a></p>`,
      bodyText: `Welcome to CloudScale Digest #142! Benchmarking modern LLM inference, Node.js latency optimizations, and 50% discount on annual developer tiers with code SCALENOW50.`,
      labels: ['INBOX'],
      isRead: true,
      isStarred: false,
      isTrash: false,
      isArchived: false,
      internalDate: new Date(Date.now() - 48 * 3600 * 1000),
      aiMetadata: {
        priority: 'low',
        category: 'promotions',
        sentiment: 'neutral',
        summary: 'CloudScale newsletter featuring LLM benchmark analysis and a 50% promotional discount offer.',
        keyInsights: ['Developer discount promotion code SCALENOW50.'],
        actionItems: [],
        deadlines: [],
      },
    },
  ];

  await EmailCache.insertMany(
    sampleThreads.map((t) => ({
      ...t,
      userId,
    }))
  );

  console.log(`[EmailService] Seeded ${sampleThreads.length} rich demo emails for user ${userId}`);
}

module.exports = {
  getEmailThreads,
  getThreadMessages,
  getMessageById,
  updateEmailStatus,
  sendEmail,
  syncEmails,
  seedDemoEmails,
};
