const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
    taskId: {
        type: String,
        required: true,
        unique: true,
        index: true,
    },
    userId: {
        type: String,
        required: true,
        index: true,
    },
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        default: '',
    },
    status: {
        type: String,
        enum: ['todo', 'in_progress', 'completed', 'cancelled'],
        default: 'todo',
        index: true,
    },
    priority: {
        type: String,
        enum: ['low', 'medium', 'high', 'urgent'],
        default: 'medium',
    },
    dueDate: {
        type: Date,
    },
    tags: [{
        type: String,
    }],
    metadata: {
        type: Map,
        of: mongoose.Schema.Types.Mixed,
        default: {},
    },
    conversationId: {
        type: String,
        index: true,
    },
}, {
    timestamps: true,
});

// Index for efficient querying
taskSchema.index({ userId: 1, status: 1 });
taskSchema.index({ userId: 1, dueDate: 1 });

// Method to mark task as in progress
taskSchema.methods.startTask = async function () {
    this.status = 'in_progress';
    return this.save();
};

// Method to complete task
taskSchema.methods.complete = async function () {
    this.status = 'completed';
    return this.save();
};

// Method to cancel task
taskSchema.methods.cancel = async function () {
    this.status = 'cancelled';
    return this.save();
};

// Static method to find overdue tasks
taskSchema.statics.findOverdue = function (userId) {
    return this.find({
        userId,
        status: { $in: ['todo', 'in_progress'] },
        dueDate: { $lt: new Date() },
    }).sort({ dueDate: 1 });
};

// Static method to find upcoming tasks
taskSchema.statics.findUpcoming = function (userId, limit = 10) {
    return this.find({
        userId,
        status: { $in: ['todo', 'in_progress'] },
        dueDate: { $gte: new Date() },
    })
        .sort({ dueDate: 1 })
        .limit(limit);
};

module.exports = mongoose.model('Task', taskSchema);
