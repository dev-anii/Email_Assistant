const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    actionType: {
      type: String,
      enum: [
        'AUTH_OAUTH',
        'AUTH_LOGOUT',
        'FETCH_EMAILS',
        'SYNC_EMAILS',
        'AI_SUMMARIZE',
        'AI_REPLY',
        'AI_CLASSIFY',
        'AI_REWRITE',
        'SEND_EMAIL',
        'LABEL_UPDATE',
        'INTEGRATION_UPDATE',
      ],
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['success', 'warning', 'error'],
      default: 'success',
      index: true,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    errorMessage: {
      type: String,
      default: '',
    },
    durationMs: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

activityLogSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('ActivityLog', activityLogSchema);
