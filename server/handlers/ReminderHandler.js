const BaseHandler = require('./BaseHandler');
const Reminder = require('../models/Reminder');
const { v4: uuidv4 } = require('uuid');
const chrono = require('chrono-node');

/**
 * Reminder Handler - Creates and manages reminders
 */
class ReminderHandler extends BaseHandler {
    canHandle(context) {
        return context.intent === 'reminder';
    }

    async process(context) {
        const { message, userId, entities, conversationId } = context;

        try {
            // Parse time from message
            const scheduledTime = this.parseTime(message, entities.time);

            if (!scheduledTime) {
                return {
                    handled: true,
                    success: false,
                    message: "I couldn't understand when you want to be reminded. Please specify a time like 'tomorrow at 3pm' or 'in 2 hours'.",
                };
            }

            // Extract title from message
            const title = this.extractTitle(message, entities.title);

            // Create reminder
            const reminder = new Reminder({
                reminderId: uuidv4(),
                userId,
                title,
                description: message,
                scheduledTime,
                conversationId,
                notificationMethod: 'browser', // Default to browser notifications
            });

            await reminder.save();

            // Format response
            const timeStr = scheduledTime.toLocaleString('en-US', {
                dateStyle: 'full',
                timeStyle: 'short',
            });

            return {
                handled: true,
                success: true,
                message: `✅ Reminder set! I'll remind you about "${title}" on ${timeStr}.`,
                data: {
                    reminder: {
                        id: reminder.reminderId,
                        title: reminder.title,
                        scheduledTime: reminder.scheduledTime,
                    },
                },
            };
        } catch (error) {
            console.error('Reminder creation error:', error);
            return {
                handled: true,
                success: false,
                message: `Failed to create reminder: ${error.message}`,
            };
        }
    }

    /**
     * Parse time from message using chrono-node
     * @param {string} message - User message
     * @param {string} timeHint - Time hint from entities
     * @returns {Date|null} Parsed date
     */
    parseTime(message, timeHint) {
        // Use chrono-node for natural language date parsing
        const parsed = chrono.parseDate(timeHint || message);

        if (parsed && parsed > new Date()) {
            return parsed;
        }

        // Fallback: try to parse common patterns manually
        return this.manualTimeParse(message);
    }

    /**
     * Manual time parsing for common patterns
     * @param {string} message - User message
     * @returns {Date|null} Parsed date
     */
    manualTimeParse(message) {
        const now = new Date();
        const lower = message.toLowerCase();

        // "in X hours/minutes"
        const inMatch = lower.match(/in (\d+)\s*(hour|minute|day)s?/);
        if (inMatch) {
            const amount = parseInt(inMatch[1]);
            const unit = inMatch[2];
            const result = new Date(now);

            if (unit === 'minute') {
                result.setMinutes(result.getMinutes() + amount);
            } else if (unit === 'hour') {
                result.setHours(result.getHours() + amount);
            } else if (unit === 'day') {
                result.setDate(result.getDate() + amount);
            }

            return result;
        }

        // "tomorrow at HH:MM"
        if (lower.includes('tomorrow')) {
            const timeMatch = message.match(/(\d{1,2}):?(\d{2})?\s*(am|pm)?/i);
            const tomorrow = new Date(now);
            tomorrow.setDate(tomorrow.getDate() + 1);

            if (timeMatch) {
                let hours = parseInt(timeMatch[1]);
                const minutes = timeMatch[2] ? parseInt(timeMatch[2]) : 0;
                const meridiem = timeMatch[3]?.toLowerCase();

                if (meridiem === 'pm' && hours < 12) hours += 12;
                if (meridiem === 'am' && hours === 12) hours = 0;

                tomorrow.setHours(hours, minutes, 0, 0);
            } else {
                tomorrow.setHours(9, 0, 0, 0); // Default to 9 AM
            }

            return tomorrow;
        }

        // "today at HH:MM"
        if (lower.includes('today') || lower.includes('tonight')) {
            const timeMatch = message.match(/(\d{1,2}):?(\d{2})?\s*(am|pm)?/i);
            const today = new Date(now);

            if (timeMatch) {
                let hours = parseInt(timeMatch[1]);
                const minutes = timeMatch[2] ? parseInt(timeMatch[2]) : 0;
                const meridiem = timeMatch[3]?.toLowerCase();

                if (meridiem === 'pm' && hours < 12) hours += 12;
                if (meridiem === 'am' && hours === 12) hours = 0;

                today.setHours(hours, minutes, 0, 0);
            } else if (lower.includes('tonight')) {
                today.setHours(20, 0, 0, 0); // Default to 8 PM
            }

            return today > now ? today : null;
        }

        return null;
    }

    /**
     * Extract title from message
     * @param {string} message - User message
     * @param {string} titleHint - Title hint from entities
     * @returns {string} Extracted title
     */
    extractTitle(message, titleHint) {
        if (titleHint) return titleHint;

        // Remove common reminder phrases
        let title = message
            .replace(/remind me (to|about|that)/gi, '')
            .replace(/set (a )?reminder (to|for|about)/gi, '')
            .replace(/tomorrow|today|tonight|in \d+ (hour|minute|day)s?/gi, '')
            .replace(/at \d{1,2}:?\d{0,2}\s*(am|pm)?/gi, '')
            .trim();

        // Capitalize first letter
        title = title.charAt(0).toUpperCase() + title.slice(1);

        return title || 'Reminder';
    }
}

module.exports = ReminderHandler;
