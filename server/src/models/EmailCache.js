const mongoose = require('mongoose');

const emailAddressSchema = new mongoose.Schema(
  {
    name: { type: String, default: '' },
    address: { type: String, default: '' },
  },
  { _id: false }
);

const actionItemSchema = new mongoose.Schema(
  {
    task: { type: String, required: true },
    completed: { type: Boolean, default: false },
    priority: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
  },
  { _id: false }
);

const emailCacheSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    threadId: {
      type: String,
      required: true,
      index: true,
    },
    messageId: {
      type: String,
      required: true,
      index: true,
    },
    from: {
      type: emailAddressSchema,
      required: true,
    },
    to: {
      type: [emailAddressSchema],
      default: [],
    },
    cc: {
      type: [emailAddressSchema],
      default: [],
    },
    bcc: {
      type: [emailAddressSchema],
      default: [],
    },
    subject: {
      type: String,
      default: '(No Subject)',
      index: true,
    },
    snippet: {
      type: String,
      default: '',
    },
    bodyHtml: {
      type: String,
      default: '',
    },
    bodyText: {
      type: String,
      default: '',
    },
    labels: {
      type: [String],
      default: ['INBOX'],
      index: true,
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
    isStarred: {
      type: Boolean,
      default: false,
      index: true,
    },
    isTrash: {
      type: Boolean,
      default: false,
      index: true,
    },
    isArchived: {
      type: Boolean,
      default: false,
      index: true,
    },
    internalDate: {
      type: Date,
      default: Date.now,
      index: true,
    },
    aiMetadata: {
      priority: {
        type: String,
        enum: ['urgent', 'high', 'medium', 'low'],
        default: 'medium',
      },
      category: {
        type: String,
        enum: ['work', 'personal', 'promotions', 'spam'],
        default: 'work',
      },
      actionItems: {
        type: [actionItemSchema],
        default: [],
      },
      deadlines: {
        type: [Date],
        default: [],
      },
      summary: {
        type: String,
        default: '',
      },
      sentiment: {
        type: String,
        enum: ['positive', 'neutral', 'negative', 'urgent'],
        default: 'neutral',
      },
      keyInsights: {
        type: [String],
        default: [],
      },
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for unique message per user
emailCacheSchema.index({ userId: 1, messageId: 1 }, { unique: true });
emailCacheSchema.index({ userId: 1, threadId: 1, internalDate: -1 });
emailCacheSchema.index({ subject: 'text', snippet: 'text', bodyText: 'text' });

module.exports = mongoose.model('EmailCache', emailCacheSchema);
