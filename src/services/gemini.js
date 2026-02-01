/**
 * Service to interact with the backend AI API
 * Replaces direct Gemini SDK usage to follow API-first architecture
 * 
 * Original local implementation backed up to: ./gemini_local.js
 */

const API_BASE_URL = 'http://localhost:4000/api';

/**
 * Send a message to the backend Gemini API
 * @param {string} message - User message
 * @returns {Promise<string>} AI response
 */
export const sendMessageToGemini = async (message) => {
    try {
        const conversationId = localStorage.getItem('pepper_conversation_id');
        const userId = localStorage.getItem('pepper_user_id') || 'default_user';

        console.log('Sending to Backend:', { message, conversationId });

        const response = await fetch(`${API_BASE_URL}/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message,
                conversationId,
                userId
            }),
        });

        if (!response.ok) {
            // Try to read error message from JSON
            let errorMsg = `Server error ${response.status}`;
            try {
                const errData = await response.json();
                if (errData.error) errorMsg = errData.error;
            } catch (e) {
                // Ignore json parse error
            }
            throw new Error(errorMsg);
        }

        const data = await response.json();

        // Save conversation ID to maintain session context
        if (data.conversationId) {
            localStorage.setItem('pepper_conversation_id', data.conversationId);
        }

        return data.message;
    } catch (error) {
        console.error("Backend API Error:", error);

        /* 
         * FALLBACK: If backend is down, provide helpful message.
         * Note: We do not fallback to client-side Gemini to avoid exposing API keys 
         * and to strictly follow the API architecture requested.
         */
        return `I'm having trouble connecting to my central brain (Backend API). Please ensure the server is running on port 4000. Error: ${error.message}`;
    }
};

/**
 * Initialize - No-op for API version as state is managed by server
 */
export const initModel = () => {
    console.log("Gemini API Service Initialized");
};
