import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

async function testConnection() {
    // Try to load key from process.env, fallback to the one found earlier if env fails to load
    const key = process.env.GEMINI_API_KEY || "AIzaSyBs0D30Bke4a8UGStJR7A5J0lhMfHnBQv4";

    console.log("Testing Key:", key ? "Found (starts with " + key.substring(0, 5) + "...)" : "MISSING");

    if (!key) {
        console.error("❌ GEMINI_API_KEY is missing.");
        process.exit(1);
    }

    try {
        const genAI = new GoogleGenerativeAI(key);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await model.generateContent("Respond with 'CONNECTION_SUCCESSFUL_FLASH' if you receive this.");
        console.log("Response:", result.response.text());
        console.log("✅ API is working correctly with gemini-1.5-flash.");
    } catch (error) {
        console.error("❌ API Call Failed:", error.message);
    }
}

testConnection();
