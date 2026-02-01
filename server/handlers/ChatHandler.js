const BaseHandler = require('./BaseHandler');
const { sendMessageToGemini } = require('../services/gemini');

/**
 * Chat Handler - Handles general conversational requests
 */
class ChatHandler extends BaseHandler {
    canHandle(context) {
        // Chat handler is the fallback - it handles everything
        return true;
    }

    async process(context) {
        const { message, conversationHistory } = context;

        try {
            // Get AI response using existing Gemini service
            const aiResponse = await sendMessageToGemini(message, conversationHistory);

            return {
                handled: true,
                success: true,
                message: aiResponse,
                data: {
                    type: 'chat',
                },
            };
        } catch (error) {
            console.error('Chat handler error:', error);
            return {
                handled: true,
                success: false,
                message: `I apologize, but I encountered an error: ${error.message}`,
            };
        }
    }
}

module.exports = ChatHandler;
