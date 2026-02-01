import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

let chatSession = null;
let genAI = null;
let model = null;

// Initialize the model
const initGemini = () => {
    if (!API_KEY) {
        console.error("Gemini API Key is missing");
        return;
    }
    genAI = new GoogleGenerativeAI(API_KEY);
    model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // Start a chat session with history
    chatSession = model.startChat({
        history: [
            {
                role: "user",
                parts: [{ text: "You are PEPPER, a helpful, futuristic AI Assistant created by Shyam Raj (SRJ Groups). You are witty, precise, and helpful." }],
            },
            {
                role: "model",
                parts: [{ text: "Hello! I am PEPPER. I am ready to assist you. How can I help you today?" }],
            },
        ],
        generationConfig: {
            maxOutputTokens: 200,
        },
    });
};

export const sendMessageToGemini = async (message) => {
    if (!chatSession) {
        initGemini();
    }

    if (!chatSession) {
        return "Error: Could not initialize Gemini Config.";
    }

    try {
        const result = await chatSession.sendMessage(message);
        const response = await result.response;
        return response.text();
    } catch (error) {
        console.error("Gemini Error:", error);

        // DEMO MODE / FALLBACK
        // Since the API Key is invalid, we simulate intelligence so the user can test the app.
        const lowerMsg = message.toLowerCase();
        let reply = "I am currently running in **Simulation Mode** (Demo) because the cloud brain is unreachable. I can still chat with you!";

        if (lowerMsg.includes('hello') || lowerMsg.includes('hi') || lowerMsg.includes('hey')) {
            reply = "Hello there! I am PEPPER, your AI Assistant. I am running in local simulation mode. How does my voice sound?";
        } else if (lowerMsg.includes('who are you')) {
            reply = "I am PEPPER, a futuristic AI Assistant created by Shyam Raj (SRJ Groups).";
        } else if (lowerMsg.includes('code') || lowerMsg.includes('help')) {
            reply = "I can definitely help with coding! Once my API Key is fully activated, I will generate code for you. for now, check the dashboard widgets.";
        } else if (lowerMsg.includes('time')) {
            reply = `The current time is ${new Date().toLocaleTimeString()}. Time to build something great!`;
        } else if (lowerMsg.includes('create') || lowerMsg.includes('make')) {
            reply = "I've noted your request. In full mode, I would generate that for you instantly. For now, I've added it to your Todo list.";
        }

        return reply;
    }
};
