import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = "AIzaSyBs0D30Bke4a8UGStJR7A5J0lhMfHnBQv4";

console.log("Verifying New Key...");

async function verify() {
    try {
        const genAI = new GoogleGenerativeAI(API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });

        const result = await model.generateContent("Test connection. Reply 'OK'.");
        const text = result.response.text();

        console.log("✅ VERIFIED: " + text);
    } catch (error) {
        console.error("❌ INVALID KEY.");
        console.error(error.message);
    }
}

verify();
