import { GoogleGenerativeAI } from "@google/generative-ai";

// Hardcoded key for testing to avoid env parsing issues in this standalone script for now
const API_KEY = "AIzaSyBWIL3VxP7hDHDZF47-DF3qF1qLPlL8oZc";

console.log("Testing Gemini API Key...");

async function testKey() {
    try {
        const genAI = new GoogleGenerativeAI(API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });

        const prompt = "Say 'Hello, valid key!' if you can read this.";
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        console.log("✅ SUCCESS: Key is valid.");
        console.log("Response:", text);
    } catch (error) {
        console.error("❌ FAILED: Key or Connection invalid.");
        console.error("Error Details:", error.message);
    }
}

testKey();
