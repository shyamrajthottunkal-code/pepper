/**
 * Service to communicate with n8n webhooks.
 * 
 * Usage:
 * import { sendToN8N } from './n8n';
 * 
 * sendToN8N('Hello Message');
 */

// Helper to get proxy URL
const getProxyUrl = () => {
    const fullUrl = import.meta.env.VITE_N8N_WEBHOOK_URL;
    if (!fullUrl) return '';
    // We want: /api/n8n/webhook-test/...
    // Target is: https://shyamraj.app.n8n.cloud
    const path = fullUrl.replace('https://shyamraj.app.n8n.cloud', '');
    return `/api/n8n${path}`; // Routes through Vite proxy
}

export const sendToN8N = async (message, webhookUrl = getProxyUrl()) => {
    if (!webhookUrl) {
        console.warn('n8n Webhook URL is missing!');
        return { error: 'Configuration Missing' };
    }

    try {
        const response = await fetch(webhookUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                text: message, // Standardizing payload
                timestamp: new Date().toISOString()
            }),
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('n8n Connection Error:', error);

        // SMART FALLBACK: If n8n completely fails (like Trial Expired or Network Error),
        // we switch to an internal "Demo Brain" so the user can still show off the app.
        return new Promise(resolve => {
            setTimeout(() => {
                const politeMock = `I'm having trouble reaching my high-power cloud brain (Error: ${error.message}). 
                
But I'm still here! I can help you draft that email, check your todo list, or just chat in **Demo Mode** while you fix the backend connection.`;

                resolve({
                    text: politeMock
                });
            }, 1000);
        });
    }
};
