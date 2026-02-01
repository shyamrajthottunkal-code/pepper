const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
    role: {
        type: String,
        required: true,
        enum: ['user', 'assistant', 'system'],
    },
    content: {
        type: String,
        required: true,
    },
    timestamp: {
        type: Date,
        default: Date.now,
    },
});

const conversationSchema = new mongoose.Schema({
    conversationId: {
        type: String,
        required: true,
        unique: true,
        index: true,
    },
    userId: {
        type: String,
        default: 'default_user',
        index: true,
    },
    title: {
        type: String,
        default: 'New Conversation',
    },
    messages: [messageSchema],
    metadata: {
        type: Map,
        of: mongoose.Schema.Types.Mixed,
        default: {},
    },
    tags: [{
        type: String,
    }],
    isArchived: {
        type: Boolean,
        default: false,
    },
}, {
    timestamps: true, // Adds createdAt and updatedAt
});

// Indexes for better query performance
conversationSchema.index({ userId: 1, createdAt: -1 });
conversationSchema.index({ tags: 1 });

// Instance methods
conversationSchema.methods.addMessage = function (role, content) {
    this.messages.push({ role, content, timestamp: new Date() });
    return this.save();
};

conversationSchema.methods.archive = function () {
    this.isArchived = true;
    return this.save();
};

// Static methods
conversationSchema.statics.findByUserId = function (userId, options = {}) {
    const query = { userId, isArchived: false };
    return this.find(query)
        .sort({ updatedAt: -1 })
        .limit(options.limit || 50);
};

conversationSchema.statics.searchByTag = function (tag, userId) {
    return this.find({ tags: tag, userId, isArchived: false })
        .sort({ updatedAt: -1 });
};

const Conversation = mongoose.model('Conversation', conversationSchema);

module.exports = Conversation;
