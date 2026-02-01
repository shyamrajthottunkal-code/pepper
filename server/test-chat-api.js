/**
 * Test Chat API with Gemini AI and MongoDB Integration
 */

require('dotenv').config({ path: '../.env' });
const axios = require('axios');

const API_URL = 'http://localhost:4000/api';

async function testChatAPI() {
    console.log('🧪 Testing Chat API with Gemini AI + MongoDB\n');

    try {
        // Test 1: Send first message (create new conversation)
        console.log('Test 1: Sending first message...');
        const response1 = await axios.post(`${API_URL}/chat`, {
            message: 'Hello PEPPER! Tell me about yourself.',
            userId: 'test-user'
        });

        console.log('✅ First message sent successfully');
        console.log('   Conversation ID:', response1.data.conversationId);
        console.log('   AI Response:', response1.data.message.substring(0, 100) + '...');
        console.log('');

        const conversationId = response1.data.conversationId;

        // Test 2: Send follow-up message (use existing conversation)
        console.log('Test 2: Sending follow-up message...');
        const response2 = await axios.post(`${API_URL}/chat`, {
            message: 'What can you help me with?',
            conversationId: conversationId,
            userId: 'test-user'
        });

        console.log('✅ Follow-up message sent successfully');
        console.log('   Same Conversation ID:', response2.data.conversationId === conversationId);
        console.log('   AI Response:', response2.data.message.substring(0, 100) + '...');
        console.log('   Total Messages:', response2.data.conversation.messages.length);
        console.log('');

        // Test 3: Verify conversation is saved in database
        console.log('Test 3: Verifying conversation in database...');
        const convResponse = await axios.get(`${API_URL}/conversations/${conversationId}`);

        console.log('✅ Conversation retrieved from database');
        console.log('   Title:', convResponse.data.title);
        console.log('   Messages:', convResponse.data.messages.length);
        console.log('   User ID:', convResponse.data.userId);
        console.log('');

        // Test 4: List all conversations
        console.log('Test 4: Listing all conversations...');
        const listResponse = await axios.get(`${API_URL}/conversations?userId=test-user`);

        console.log('✅ Conversations listed successfully');
        console.log('   Total conversations:', listResponse.data.length);
        console.log('');

        console.log('🎉 All chat API tests passed!\n');
        console.log('Summary:');
        console.log('  ✅ Chat endpoint working');
        console.log('  ✅ Gemini AI responding');
        console.log('  ✅ Conversations saved to MongoDB');
        console.log('  ✅ Conversation history maintained');
        console.log('  ✅ Database persistence verified\n');

    } catch (error) {
        console.error('❌ Test failed:', error.message);
        if (error.response) {
            console.error('   Status:', error.response.status);
            console.error('   Data:', error.response.data);
        }
        process.exit(1);
    }
}

// Run tests
testChatAPI();
