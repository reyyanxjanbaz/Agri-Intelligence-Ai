const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: true
  },
  userId: {
    type: String,
    required: false // Anonymous users allowed
  },
  userType: {
    type: String,
    enum: ['farmer', 'merchant', 'consumer'],
    required: true
  },
  messages: [{
    role: {
      type: String,
      enum: ['user', 'assistant', 'system'],
      required: true
    },
    content: {
      type: String,
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    metadata: {
      crop: String,
      timeRange: String,
      priceData: mongoose.Schema.Types.Mixed
    }
  }],
  context: {
    currentCrop: String,
    currentTimeRange: String,
    userPreferences: mongoose.Schema.Types.Mixed,
    sessionData: mongoose.Schema.Types.Mixed
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for efficient queries (fixed to avoid duplication)
conversationSchema.index({ sessionId: 1 }, { unique: true });
conversationSchema.index({ userId: 1 });
conversationSchema.index({ createdAt: -1 });

// Method to add message to conversation
conversationSchema.methods.addMessage = function(role, content, metadata = {}) {
  this.messages.push({
    role,
    content,
    metadata
  });
  this.updatedAt = new Date();
  return this.save();
};

// Method to get recent messages for context
conversationSchema.methods.getRecentMessages = function(limit = 10) {
  return this.messages.slice(-limit);
};

// Method to update context
conversationSchema.methods.updateContext = function(newContext) {
  this.context = { ...this.context, ...newContext };
  this.updatedAt = new Date();
  return this.save();
};

module.exports = mongoose.model('Conversation', conversationSchema);