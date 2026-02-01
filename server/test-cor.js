/**
 * Test script for COR (Chain of Responsibility) functionality
 * Tests intent detection, reminder creation, task creation, and workflow triggering
 */

const axios = require('axios');

const API_BASE_URL = 'http://localhost:4000/api';

// Test messages for different intents
const testMessages = [
    {
        name: 'Reminder - Tomorrow',
        message: 'Remind me to call John tomorrow at 3pm',
        expectedIntent: 'reminder'
    },
    {
        name: 'Reminder - In 2 hours',
        message: 'Set a reminder to check emails in 2 hours',
        expectedIntent: 'reminder'
    },
    {
        name: 'Task - Simple',
        message: 'Create a task to finish the project report',
        expectedIntent: 'task'
    },
    {
        name: 'Task - With priority',
        message: 'Add a high priority task to review code',
        expectedIntent: 'task'
    },
    {
        name: 'Workflow - Trigger',
        message: 'Run the email automation workflow',
        expectedIntent: 'workflow'
    },
    {
        name: 'Chat - General question',
        message: 'What is the weather like today?',
        expectedIntent: 'chat'
    },
    {
        name: 'Chat - Greeting',
        message: 'Hello, how are you?',
        expectedIntent: 'chat'
    }
];

async function testChatEndpoint(testCase) {
    try {
        console.log(`\n🧪 Testing: ${testCase.name}`);
        console.log(`📝 Message: "${testCase.message}"`);

        const response = await axios.post(`${API_BASE_URL}/chat`, {
            message: testCase.message,
            userId: 'test_user'
        });

        const { intent, confidence, message: aiResponse, data } = response.data;

        console.log(`✅ Intent: ${intent} (Confidence: ${(confidence * 100).toFixed(0)}%)`);
        console.log(`💬 Response: ${aiResponse.substring(0, 100)}${aiResponse.length > 100 ? '...' : ''}`);

        if (data) {
            if (data.reminder) {
                console.log(`📅 Reminder created: ${data.reminder.title}`);
                console.log(`⏰ Scheduled for: ${new Date(data.reminder.scheduledTime).toLocaleString()}`);
            }
            if (data.task) {
                console.log(`✓ Task created: ${data.task.title}`);
                console.log(`📊 Priority: ${data.task.priority}`);
            }
        }

        // Verify intent matches expected
        if (intent === testCase.expectedIntent) {
            console.log(`✅ Intent detection PASSED`);
        } else {
            console.log(`⚠️  Intent detection MISMATCH: Expected ${testCase.expectedIntent}, got ${intent}`);
        }

        return { success: true, intent, confidence };
    } catch (error) {
        console.error(`❌ Test failed: ${error.message}`);
        if (error.response) {
            console.error(`   Error details: ${JSON.stringify(error.response.data)}`);
        }
        return { success: false, error: error.message };
    }
}

async function testReminderAPI() {
    console.log('\n\n📋 Testing Reminder API Endpoints...\n');

    try {
        // Get upcoming reminders
        console.log('📅 Fetching upcoming reminders...');
        const response = await axios.get(`${API_BASE_URL}/reminders/upcoming?userId=test_user`);
        console.log(`✅ Found ${response.data.length} upcoming reminders`);

        if (response.data.length > 0) {
            const reminder = response.data[0];
            console.log(`   First reminder: "${reminder.title}" at ${new Date(reminder.scheduledTime).toLocaleString()}`);
        }
    } catch (error) {
        console.error(`❌ Reminder API test failed: ${error.message}`);
    }
}

async function testTaskAPI() {
    console.log('\n\n✓ Testing Task API Endpoints...\n');

    try {
        // Get all tasks
        console.log('📋 Fetching tasks...');
        const response = await axios.get(`${API_BASE_URL}/tasks?userId=test_user`);
        console.log(`✅ Found ${response.data.length} tasks`);

        if (response.data.length > 0) {
            const task = response.data[0];
            console.log(`   First task: "${task.title}" (${task.status}, ${task.priority} priority)`);
        }
    } catch (error) {
        console.error(`❌ Task API test failed: ${error.message}`);
    }
}

async function runAllTests() {
    console.log('🚀 Starting COR System Tests...');
    console.log('='.repeat(60));

    const results = [];

    // Test each message
    for (const testCase of testMessages) {
        const result = await testChatEndpoint(testCase);
        results.push({ ...testCase, ...result });

        // Wait a bit between requests
        await new Promise(resolve => setTimeout(resolve, 500));
    }

    // Test API endpoints
    await testReminderAPI();
    await testTaskAPI();

    // Summary
    console.log('\n\n' + '='.repeat(60));
    console.log('📊 Test Summary');
    console.log('='.repeat(60));

    const passed = results.filter(r => r.success && r.intent === r.expectedIntent).length;
    const total = results.length;

    console.log(`✅ Passed: ${passed}/${total}`);
    console.log(`❌ Failed: ${total - passed}/${total}`);

    if (passed === total) {
        console.log('\n🎉 All tests passed!');
    } else {
        console.log('\n⚠️  Some tests failed. Check the output above for details.');
    }
}

// Run tests
runAllTests().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
});
