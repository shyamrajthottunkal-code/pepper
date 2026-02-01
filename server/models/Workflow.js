const mongoose = require('mongoose');

const workflowSchema = new mongoose.Schema({
    workflowId: {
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
    name: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        default: '',
    },
    status: {
        type: String,
        enum: ['active', 'inactive', 'error', 'draft'],
        default: 'draft',
    },
    n8nWorkflowId: {
        type: String,
        index: true,
    },
    configuration: {
        type: Map,
        of: mongoose.Schema.Types.Mixed,
        default: {},
    },
    triggers: [{
        type: {
            type: String,
            enum: ['manual', 'scheduled', 'webhook', 'event'],
        },
        config: mongoose.Schema.Types.Mixed,
    }],
    lastRun: {
        timestamp: Date,
        status: {
            type: String,
            enum: ['success', 'failed', 'running'],
        },
        duration: Number, // in milliseconds
        error: String,
    },
    executionCount: {
        type: Number,
        default: 0,
    },
    tags: [{
        type: String,
    }],
}, {
    timestamps: true,
});

// Indexes
workflowSchema.index({ userId: 1, status: 1 });
workflowSchema.index({ tags: 1 });

// Instance methods
workflowSchema.methods.activate = function () {
    this.status = 'active';
    return this.save();
};

workflowSchema.methods.deactivate = function () {
    this.status = 'inactive';
    return this.save();
};

workflowSchema.methods.recordExecution = function (status, duration, error = null) {
    this.lastRun = {
        timestamp: new Date(),
        status,
        duration,
        error,
    };
    this.executionCount += 1;
    return this.save();
};

// Static methods
workflowSchema.statics.findActiveByUserId = function (userId) {
    return this.find({ userId, status: 'active' })
        .sort({ updatedAt: -1 });
};

workflowSchema.statics.findByTag = function (tag, userId) {
    return this.find({ tags: tag, userId })
        .sort({ updatedAt: -1 });
};

const Workflow = mongoose.model('Workflow', workflowSchema);

module.exports = Workflow;
