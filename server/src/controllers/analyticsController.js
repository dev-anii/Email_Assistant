const EmailCache = require('../models/EmailCache');
const ActivityLog = require('../models/ActivityLog');
const { getLogs } = require('../services/logService');

/**
 * GET /api/analytics/dashboard
 */
async function getDashboardAnalytics(req, res, next) {
  try {
    const userId = req.userId;

    const [
      totalEmails,
      unreadCount,
      starredCount,
      priorityStats,
      categoryStats,
      actionItemsDocs,
      aiLogsCount,
      recentLogs,
    ] = await Promise.all([
      EmailCache.countDocuments({ userId, isTrash: false }),
      EmailCache.countDocuments({ userId, isRead: false, isTrash: false }),
      EmailCache.countDocuments({ userId, isStarred: true, isTrash: false }),
      EmailCache.aggregate([
        { $match: { userId, isTrash: false } },
        { $group: { _id: '$aiMetadata.priority', count: { $sum: 1 } } },
      ]),
      EmailCache.aggregate([
        { $match: { userId, isTrash: false } },
        { $group: { _id: '$aiMetadata.category', count: { $sum: 1 } } },
      ]),
      EmailCache.find(
        { userId, 'aiMetadata.actionItems.0': { $exists: true }, isTrash: false },
        { subject: 1, 'aiMetadata.actionItems': 1, 'aiMetadata.deadlines': 1, threadId: 1 }
      )
        .sort({ updatedAt: -1 })
        .limit(10)
        .lean(),
      ActivityLog.countDocuments({
        userId,
        actionType: { $in: ['AI_SUMMARIZE', 'AI_REPLY', 'AI_CLASSIFY', 'AI_REWRITE'] },
      }),
      ActivityLog.find({ userId }).sort({ createdAt: -1 }).limit(10).lean(),
    ]);

    // Flatten priority counts
    const priorityDistribution = { urgent: 0, high: 0, medium: 0, low: 0 };
    priorityStats.forEach((p) => {
      if (p._id && priorityDistribution.hasOwnProperty(p._id)) {
        priorityDistribution[p._id] = p.count;
      }
    });

    // Flatten category counts
    const categoryDistribution = { work: 0, personal: 0, promotions: 0, spam: 0 };
    categoryStats.forEach((c) => {
      if (c._id && categoryDistribution.hasOwnProperty(c._id)) {
        categoryDistribution[c._id] = c.count;
      }
    });

    // Extract pending action items and deadlines
    const pendingActionItems = [];
    const upcomingDeadlines = [];

    actionItemsDocs.forEach((doc) => {
      if (doc.aiMetadata?.actionItems) {
        doc.aiMetadata.actionItems.forEach((item) => {
          pendingActionItems.push({
            task: item.task,
            completed: item.completed,
            priority: item.priority || 'medium',
            emailSubject: doc.subject,
            threadId: doc.threadId,
          });
        });
      }
      if (doc.aiMetadata?.deadlines) {
        doc.aiMetadata.deadlines.forEach((dl) => {
          upcomingDeadlines.push({
            date: dl,
            emailSubject: doc.subject,
            threadId: doc.threadId,
          });
        });
      }
    });

    return res.json({
      success: true,
      data: {
        metrics: {
          totalEmails,
          unreadCount,
          starredCount,
          aiOperationsExecuted: aiLogsCount,
          pendingTasksCount: pendingActionItems.filter((i) => !i.completed).length,
        },
        priorityDistribution,
        categoryDistribution,
        pendingActionItems: pendingActionItems.slice(0, 15),
        upcomingDeadlines: upcomingDeadlines.slice(0, 8),
        recentActivity: recentLogs,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/activity
 */
async function getActivity(req, res, next) {
  try {
    const { page, limit, actionType, status } = req.query;
    const result = await getLogs(req.userId, { page, limit, actionType, status });

    return res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getDashboardAnalytics,
  getActivity,
};
