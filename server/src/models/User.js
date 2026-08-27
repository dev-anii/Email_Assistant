const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    avatarUrl: {
      type: String,
      default: '',
    },
    role: {
      type: String,
      enum: ['admin', 'operator'],
      default: 'operator',
    },
    preferences: {
      defaultTone: {
        type: String,
        enum: ['professional', 'friendly', 'formal', 'concise'],
        default: 'professional',
      },
      aiProvider: {
        type: String,
        enum: ['openrouter', 'gemini', 'auto'],
        default: 'auto',
      },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('User', userSchema);
