const BaseHandler = require('./BaseHandler');
const Task = require('../models/Task');
const { v4: uuidv4 } = require('uuid');
const chrono = require('chrono-node');

/**
 * Task Handler - Creates and manages tasks/todos
 */
class TaskHandler extends BaseHandler {
    canHandle(context) {
        return context.intent === 'task';
    }

    async process(context) {
        const { message, userId, entities, conversationId } = context;

        try {
            // Extract task details
            const title = this.extractTitle(message, entities.title);
            const priority = entities.priority || 'medium';
            const dueDate = this.parseDueDate(message, entities.time);

            // Create task
            const task = new Task({
                taskId: uuidv4(),
                userId,
                title,
                description: message,
                priority,
                dueDate,
                conversationId,
                status: 'todo',
            });

            await task.save();

            // Format response
            let responseMsg = `✅ Task created: "${title}" (Priority: ${priority})`;
            if (dueDate) {
                const dueDateStr = dueDate.toLocaleDateString('en-US', {
                    dateStyle: 'full',
                });
                responseMsg += `\nDue: ${dueDateStr}`;
            }

            return {
                handled: true,
                success: true,
                message: responseMsg,
                data: {
                    task: {
                        id: task.taskId,
                        title: task.title,
                        priority: task.priority,
                        dueDate: task.dueDate,
                        status: task.status,
                    },
                },
            };
        } catch (error) {
            console.error('Task creation error:', error);
            return {
                handled: true,
                success: false,
                message: `Failed to create task: ${error.message}`,
            };
        }
    }

    /**
     * Parse due date from message
     * @param {string} message - User message
     * @param {string} timeHint - Time hint from entities
     * @returns {Date|null} Parsed date
     */
    parseDueDate(message, timeHint) {
        if (!timeHint && !message.match(/by|due|deadline|until/i)) {
            return null; // No due date mentioned
        }

        const parsed = chrono.parseDate(timeHint || message);
        return parsed && parsed > new Date() ? parsed : null;
    }

    /**
     * Extract title from message
     * @param {string} message - User message
     * @param {string} titleHint - Title hint from entities
     * @returns {string} Extracted title
     */
    extractTitle(message, titleHint) {
        if (titleHint) return titleHint;

        // Remove common task phrases
        let title = message
            .replace(/create (a )?task (to|for|about)?/gi, '')
            .replace(/add (a )?task (to|for|about)?/gi, '')
            .replace(/todo:?/gi, '')
            .replace(/to-?do:?/gi, '')
            .replace(/by|due|deadline|until .*/gi, '')
            .trim();

        // Capitalize first letter
        title = title.charAt(0).toUpperCase() + title.slice(1);

        return title || 'New Task';
    }
}

module.exports = TaskHandler;
