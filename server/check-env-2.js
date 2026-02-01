require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

console.log('Checking environment variables...');
const key = process.env.GEMINI_API_KEY;

if (!key) {
    console.error('❌ GEMINI_API_KEY is MISSING in process.env');
    process.exit(1);
}

console.log(`✅ GEMINI_API_KEY is present.`);
console.log(`Key length: ${key.length}`);
console.log(`Key start: ${key.substring(0, 4)}...`);
console.log(`Key end: ...${key.substring(key.length - 4)}`);

async function testConnection() {
    console.log('Testing connection to Gemini...');
    try {
        const genAI = new GoogleGenerativeAI(key);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const result = await model.generateContent('ping');
        const response = await result.response;
        console.log('✅ Connection SUCCESS!');
        console.log('Response:', response.text());
    } catch (error) {
        console.error('❌ Connection FAILED:', error.message);
    }
}

testConnection();
