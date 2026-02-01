import { GoogleGenerativeAI } from "@google/generative-ai";

// The user provided key
const API_KEY = "AIzaSyBQegVCoKWH1mP7jHLU7877MJfplBaCA_A";

async function verify() {
    console.log(`Testing key: ${API_KEY.substring(0, 10)}...`);
    try {
        const genAI = new GoogleGenerativeAI(API_KEY);
        // Use a lightweight model for the test
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        console.log("Attempting to generate content...");
        const result = await model.generateContent("Reply with 'OK'");
        const response = await result.response;
        console.log("✅ API Key is WORKING! Response:", response.text());
    } catch (error) {
        console.error("❌ API Key FAILED.");
        console.error("Error message:", error.message);
        console.error("\nTROUBLESHOOTING:");
        console.error("1. Did you enable 'Google Generative AI API' in Google Cloud Console?");
        console.error("2. Is the key restricted to specific IP addresses? (Try 'None' for waiting)");
        console.error("3. Is the project linked to a billing account (if using Pro models)?");
    }
}

verify();
