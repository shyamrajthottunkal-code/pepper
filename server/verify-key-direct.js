import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = "AIzaSyBQegVCoKWH1mP7jHLU7877MJfplBaCA_A";

console.log(`Testing Hardcoded Key: ${API_KEY}`);

async function test() {
    try {
        const genAI = new GoogleGenerativeAI(API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        console.log("Sending request...");
        const result = await model.generateContent("Hello");
        const response = await result.response;
        console.log("✅ Success! Response:", response.text());
    } catch (e) {
        console.error("❌ Failed:", e.message);
        if (e.message.includes("API key not valid")) {
            console.log("👉 The key is definitely invalid, revoked, or has insufficient permissions (e.g. Generative AI API not enabled).");
        }
    }
}

test();
