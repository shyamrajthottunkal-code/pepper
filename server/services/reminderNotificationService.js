const Reminder = require('../models/Reminder');

/**
 * Reminder Notification Service
 * Checks for due reminders and sends notifications
 */
class ReminderNotificationService {
    constructor() {
        this.checkInterval = 60000; // Check every 60 seconds
        this.intervalId = null;
        this.isRunning = false;
    }

    /**
     * Start the notification service
     */
    start() {
        if (this.isRunning) {
            console.log('⚠️  Reminder notification service is already running');
            return;
        }

        console.log('🔔 Starting reminder notification service...');
        this.isRunning = true;

        // Check immediately on start
        this.checkReminders();

        // Then check at regular intervals
        this.intervalId = setInterval(() => {
            this.checkReminders();
        }, this.checkInterval);

        console.log(`✅ Reminder notification service started (checking every ${this.checkInterval / 1000}s)`);
    }

    /**
     * Stop the notification service
     */
    stop() {
        if (!this.isRunning) {
            console.log('⚠️  Reminder notification service is not running');
            return;
        }

        console.log('🛑 Stopping reminder notification service...');

        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }

        this.isRunning = false;
        console.log('✅ Reminder notification service stopped');
    }

    /**
     * Check for due reminders and send notifications
     */
    async checkReminders() {
        try {
            const now = new Date();
            const dueReminders = await Reminder.findDueReminders(now);

            if (dueReminders.length === 0) {
                return; // No reminders due
            }

            console.log(`📬 Found ${dueReminders.length} due reminder(s)`);

            for (const reminder of dueReminders) {
                await this.sendNotification(reminder);
            }
        } catch (error) {
            console.error('Error checking reminders:', error);
        }
    }

    /**
     * Send notification for a reminder
     * @param {Object} reminder - Reminder document
     */
    async sendNotification(reminder) {
        try {
            console.log(`🔔 Sending notification for reminder: ${reminder.title}`);

            // Store notification in a queue or send via WebSocket
            // For now, we'll just mark it as notified and log it
            await reminder.markNotified();

            // In a real implementation, you would:
            // 1. Send browser push notification via Web Push API
            // 2. Send email via SendGrid/Mailgun
            // 3. Send SMS via Twilio
            // 4. Emit WebSocket event to connected clients

            // For this implementation, we'll store notifications that can be polled
            console.log(`✅ Notification sent for: ${reminder.title}`);

            // Handle recurring reminders
            if (reminder.recurring && reminder.recurring.enabled) {
                await this.scheduleRecurring(reminder);
            }
        } catch (error) {
            console.error(`Error sending notification for reminder ${reminder.reminderId}:`, error);
        }
    }

    /**
     * Schedule next occurrence of recurring reminder
     * @param {Object} reminder - Reminder document
     */
    async scheduleRecurring(reminder) {
        try {
            const { frequency, endDate } = reminder.recurring;
            const nextTime = new Date(reminder.scheduledTime);

            // Calculate next occurrence
            switch (frequency) {
                case 'daily':
                    nextTime.setDate(nextTime.getDate() + 1);
                    break;
                case 'weekly':
                    nextTime.setDate(nextTime.getDate() + 7);
                    break;
                case 'monthly':
                    nextTime.setMonth(nextTime.getMonth() + 1);
                    break;
                case 'yearly':
                    nextTime.setFullYear(nextTime.getFullYear() + 1);
                    break;
            }

            // Check if we should continue recurring
            if (endDate && nextTime > endDate) {
                console.log(`Recurring reminder ${reminder.reminderId} has reached end date`);
                return;
            }

            // Create new reminder for next occurrence
            const Reminder = require('../models/Reminder');
            const { v4: uuidv4 } = require('uuid');

            const nextReminder = new Reminder({
                reminderId: uuidv4(),
                userId: reminder.userId,
                title: reminder.title,
                description: reminder.description,
                scheduledTime: nextTime,
                notificationMethod: reminder.notificationMethod,
                recurring: reminder.recurring,
                conversationId: reminder.conversationId,
            });

            await nextReminder.save();
            console.log(`✅ Scheduled next occurrence of recurring reminder: ${nextTime}`);
        } catch (error) {
            console.error('Error scheduling recurring reminder:', error);
        }
    }

    /**
     * Get pending notifications for a user
     * @param {string} userId - User ID
     * @returns {Promise<Array>} Pending notifications
     */
    async getPendingNotifications(userId) {
        try {
            const notifications = await Reminder.find({
                userId,
                status: 'notified',
            })
                .sort({ scheduledTime: -1 })
                .limit(20);

            return notifications;
        } catch (error) {
            console.error('Error getting pending notifications:', error);
            return [];
        }
    }

    /**
     * Clear notification (mark as completed)
     * @param {string} reminderId - Reminder ID
     */
    async clearNotification(reminderId) {
        try {
            const reminder = await Reminder.findOne({ reminderId });
            if (reminder) {
                await reminder.complete();
                console.log(`✅ Cleared notification: ${reminder.title}`);
            }
        } catch (error) {
            console.error('Error clearing notification:', error);
        }
    }
}

// Create singleton instance
const notificationService = new ReminderNotificationService();

module.exports = notificationService;
