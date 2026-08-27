const mongoose = require('mongoose');

const integrationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    provider: {
      type: String,
      enum: ['gmail'],
      default: 'gmail',
      required: true,
    },
    emailAddress: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['connected', 'disconnected', 'expired'],
      default: 'disconnected',
    },
    encryptedAccessToken: {
      type: String,
      default: '',
    },
    encryptedRefreshToken: {
      type: String,
      default: '',
    },
    tokenExpiry: {
      type: Date,
    },
    scopes: {
      type: [String],
      default: [],
    },
    lastSyncedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to ensure one Gmail integration record per user
integrationSchema.index({ userId: 1, provider: 1 }, { unique: true });

module.exports = mongoose.model('Integration', integrationSchema);
