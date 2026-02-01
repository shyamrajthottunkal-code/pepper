const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema({
    reminderId: {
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
    scheduledTime: {
        type: Date,
        required: true,
        index: true,
    },
    status: {
        type: String,
        enum: ['pending', 'notified', 'completed', 'cancelled'],
        default: 'pending',
        index: true,
    },
    notificationSent: {
        type: Boolean,
        default: false,
    },
    notificationMethod: {
        type: String,
        enum: ['browser', 'email', 'sms', 'all'],
        default: 'browser',
    },
    recurring: {
        enabled: {
            type: Boolean,
            default: false,
        },
        frequency: {
            type: String,
            enum: ['daily', 'weekly', 'monthly', 'yearly'],
        },
        endDate: {
            type: Date,
        },
    },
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

// Index for efficient querying of pending reminders
reminderSchema.index({ status: 1, scheduledTime: 1 });

// Method to mark reminder as notified
reminderSchema.methods.markNotified = async function () {
    this.status = 'notified';
    this.notificationSent = true;
    return this.save();
};

// Method to complete reminder
reminderSchema.methods.complete = async function () {
    this.status = 'completed';
    return this.save();
};

// Method to cancel reminder
reminderSchema.methods.cancel = async function () {
    this.status = 'cancelled';
    return this.save();
};

// Static method to find pending reminders that need notification
reminderSchema.statics.findDueReminders = function (currentTime = new Date()) {
    return this.find({
        status: 'pending',
        scheduledTime: { $lte: currentTime },
        notificationSent: false,
    }).sort({ scheduledTime: 1 });
};

// Static method to find upcoming reminders for a user
reminderSchema.statics.findUpcoming = function (userId, limit = 10) {
    return this.find({
        userId,
        status: 'pending',
        scheduledTime: { $gte: new Date() },
    })
        .sort({ scheduledTime: 1 })
        .limit(limit);
};

module.exports = mongoose.model('Reminder', reminderSchema);
