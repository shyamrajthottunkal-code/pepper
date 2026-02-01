const IntentDetector = require('./IntentDetector');
const ReminderHandler = require('./ReminderHandler');
const TaskHandler = require('./TaskHandler');
const WorkflowHandler = require('./WorkflowHandler');
const ChatHandler = require('./ChatHandler');

/**
 * Handler Chain Orchestrator
 * Manages the Chain of Responsibility pattern
 */
class HandlerChain {
    constructor() {
        this.intentDetector = new IntentDetector();
        this.setupChain();
    }

    /**
     * Setup the handler chain
     */
    setupChain() {
        // Create handlers
        const reminderHandler = new ReminderHandler();
        const taskHandler = new TaskHandler();
        const workflowHandler = new WorkflowHandler();
        const chatHandler = new ChatHandler();

        // Chain them together
        // Order matters: more specific handlers first, general handler last
        reminderHandler.setNext(taskHandler);
        taskHandler.setNext(workflowHandler);
        workflowHandler.setNext(chatHandler);

        // Store the first handler
        this.firstHandler = reminderHandler;
    }

    /**
     * Process a user message through the handler chain
     * @param {Object} params - Processing parameters
     * @param {string} params.message - User message
     * @param {string} params.userId - User ID
     * @param {string} params.conversationId - Conversation ID
     * @param {Array} params.conversationHistory - Previous messages
     * @returns {Promise<Object>} Processing result
     */
    async process({ message, userId, conversationId, conversationHistory = [] }) {
        try {
            // Step 1: Detect intent
            const intentResult = await this.intentDetector.detectIntent(message);

            console.log('Intent detected:', intentResult);

            // Step 2: Build context for handlers
            const context = {
                message,
                userId,
                conversationId,
                conversationHistory,
                intent: intentResult.intent,
                confidence: intentResult.confidence,
                entities: intentResult.entities,
            };

            // Step 3: Process through handler chain
            const result = await this.firstHandler.handle(context);

            // Step 4: Add intent info to result
            return {
                ...result,
                intent: intentResult.intent,
                confidence: intentResult.confidence,
            };
        } catch (error) {
            console.error('Handler chain error:', error);
            return {
                handled: false,
                success: false,
                message: `System error: ${error.message}`,
            };
        }
    }

    /**
     * Get handler statistics
     * @returns {Object} Handler stats
     */
    getStats() {
        return {
            handlers: [
                'ReminderHandler',
                'TaskHandler',
                'WorkflowHandler',
                'ChatHandler',
            ],
            intentDetector: 'Gemini-powered',
        };
    }
}

module.exports = HandlerChain;
