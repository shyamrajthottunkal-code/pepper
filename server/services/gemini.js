const { GoogleGenerativeAI } = require('@google/generative-ai');

const API_KEY = process.env.GEMINI_API_KEY;

if (!API_KEY) {
    console.warn('⚠️  GEMINI_API_KEY not found in environment variables');
}

/**
 * Initialize Gemini AI with conversation history
 * @param {Array} conversationHistory - Array of messages from MongoDB
 * @returns {Object} Chat session
 */
function initGeminiWithHistory(conversationHistory = []) {
    if (!API_KEY) {
        throw new Error('Gemini API Key is missing');
    }

    const genAI = new GoogleGenerativeAI(API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    // Convert MongoDB message format to Gemini format
    const history = [
        {
            role: 'user',
            parts: [{ text: 'You are PEPPER, a helpful, futuristic AI Assistant created by Shyam Raj (SRJ Groups). You are witty, precise, and helpful.' }],
        },
        {
            role: 'model',
            parts: [{ text: 'Hello! I am PEPPER. I am ready to assist you. How can I help you today?' }],
        },
    ];

    // Add conversation history from database
    conversationHistory.forEach(msg => {
        if (msg.role === 'user' || msg.role === 'model') {
            history.push({
                role: msg.role === 'assistant' ? 'model' : msg.role,
                parts: [{ text: msg.content }],
            });
        }
    });

    const chatSession = model.startChat({
        history,
        generationConfig: {
            maxOutputTokens: 500,
            temperature: 0.7,
        },
    });

    return chatSession;
}

/**
 * Send a message to Gemini AI with conversation context
 * @param {string} message - User message
 * @param {Array} conversationHistory - Previous messages from database
 * @returns {Promise<string>} AI response
 */
async function sendMessageToGemini(message, conversationHistory = []) {
    try {
        const chatSession = initGeminiWithHistory(conversationHistory);
        const result = await chatSession.sendMessage(message);
        const response = await result.response;
        return response.text();
    } catch (error) {
        console.error('Gemini AI Error:', error);

        // Fallback response
        return `I apologize, but I'm having trouble connecting to my AI brain right now. Error: ${error.message}. Please try again in a moment.`;
    }
}

module.exports = {
    sendMessageToGemini,
    initGeminiWithHistory,
};
