const ActivityLog = require('../models/ActivityLog');
const { emitToUser } = require('../config/socket');

/**
 * Creates an activity log entry and streams to the client.
 */
async function logActivity({ userId, actionType, status = 'success', metadata = {}, errorMessage = '', durationMs = 0 }) {
  if (!userId) return null;

  try {
    const log = await ActivityLog.create({
      userId,
      actionType,
      status,
      metadata,
      errorMessage,
      durationMs,
    });

    // Stream real-time activity update to the user
    emitToUser(userId, 'activity:new', log);

    return log;
  } catch (error) {
    console.error('[LogService] Error logging activity:', error.message);
    return null;
  }
}

/**
 * Fetches paginated activity logs for a user.
 */
async function getLogs(userId, { page = 1, limit = 20, actionType, status } = {}) {
  const query = { userId };
  if (actionType) query.actionType = actionType;
  if (status) query.status = status;

  const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  const [logs, total] = await Promise.all([
    ActivityLog.find(query).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit, 10)).lean(),
    ActivityLog.countDocuments(query),
  ]);

  return {
    logs,
    pagination: {
      total,
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      totalPages: Math.ceil(total / parseInt(limit, 10)) || 1,
    },
  };
}

module.exports = {
  logActivity,
  getLogs,
};
