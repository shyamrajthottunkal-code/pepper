import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = "AIzaSyBQegVCoKWH1mP7jHLU7877MJfplBaCA_A";

async function verify() {
    console.log("Testing...");
    const genAI = new GoogleGenerativeAI(API_KEY);

    // Try Flash first
    try {
        console.log("Trying gemini-1.5-flash...");
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        await model.generateContent("test");
        console.log("✅ Success with flash!");
        return;
    } catch (e) {
        console.log("❌ Flash failed: " + e.message);
    }

    // Try Pro as fallback
    try {
        console.log("Trying gemini-pro...");
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });
        await model.generateContent("test");
        console.log("✅ Success with pro!");
        return;
    } catch (e) {
        console.log("❌ Pro failed: " + e.message);
    }
}

verify();
