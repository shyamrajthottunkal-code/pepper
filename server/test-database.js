/**
 * Database Connection Test Script
 * Run this to verify MongoDB connection and test basic CRUD operations
 */

require('dotenv').config({ path: '../.env' });
const { connectDB, disconnectDB } = require('./db');
const Conversation = require('./models/Conversation');
const UserPreference = require('./models/UserPreference');
const Workflow = require('./models/Workflow');

async function testDatabase() {
    console.log('🧪 Starting database tests...\n');

    try {
        // Test 1: Connect to database
        console.log('Test 1: Connecting to MongoDB...');
        const connection = await connectDB();

        if (!connection) {
            console.error('❌ Failed to connect to MongoDB');
            console.log('\n💡 Make sure MongoDB is running:');
            console.log('   - Local: Start MongoDB service');
            console.log('   - Atlas: Check your MONGODB_URI in .env');
            return;
        }
        console.log('✅ Connected to MongoDB\n');

        // Test 2: Create a conversation
        console.log('Test 2: Creating a conversation...');
        const conversation = new Conversation({
            conversationId: 'test-conv-' + Date.now(),
            userId: 'test-user',
            title: 'Test Conversation',
            messages: [
                { role: 'user', content: 'Hello, PEPPER!' },
                { role: 'assistant', content: 'Hello! How can I help you today?' },
            ],
            tags: ['test', 'demo'],
        });
        await conversation.save();
        console.log('✅ Created conversation:', conversation.conversationId);
        console.log('   Messages:', conversation.messages.length);
        console.log('   Tags:', conversation.tags.join(', '));
        console.log('');

        // Test 3: Read conversation
        console.log('Test 3: Reading conversation...');
        const foundConv = await Conversation.findOne({
            conversationId: conversation.conversationId
        });
        console.log('✅ Found conversation:', foundConv.title);
        console.log('   Created at:', foundConv.createdAt);
        console.log('');

        // Test 4: Update conversation
        console.log('Test 4: Updating conversation...');
        await foundConv.addMessage('user', 'Can you help me with workflows?');
        console.log('✅ Added message to conversation');
        console.log('   Total messages:', foundConv.messages.length);
        console.log('');

        // Test 5: Create user preferences
        console.log('Test 5: Creating user preferences...');
        const preference = await UserPreference.findOrCreate('test-user');
        preference.theme = 'dark';
        preference.settings.language = 'en';
        preference.settings.aiModel = 'gemini-pro';
        await preference.save();
        console.log('✅ Created user preferences');
        console.log('   Theme:', preference.theme);
        console.log('   AI Model:', preference.settings.aiModel);
        console.log('');

        // Test 6: Create workflow
        console.log('Test 6: Creating workflow...');
        const workflow = new Workflow({
            workflowId: 'test-workflow-' + Date.now(),
            userId: 'test-user',
            name: 'Test Automation',
            description: 'A test workflow for database verification',
            status: 'draft',
            tags: ['test', 'automation'],
        });
        await workflow.save();
        console.log('✅ Created workflow:', workflow.name);
        console.log('   Status:', workflow.status);
        console.log('');

        // Test 7: Activate workflow
        console.log('Test 7: Activating workflow...');
        await workflow.activate();
        console.log('✅ Workflow activated');
        console.log('   New status:', workflow.status);
        console.log('');

        // Test 8: Query operations
        console.log('Test 8: Testing query operations...');
        const userConversations = await Conversation.findByUserId('test-user');
        const activeWorkflows = await Workflow.findActiveByUserId('test-user');
        console.log('✅ Query operations successful');
        console.log('   User conversations:', userConversations.length);
        console.log('   Active workflows:', activeWorkflows.length);
        console.log('');

        // Test 9: Cleanup - Delete test data
        console.log('Test 9: Cleaning up test data...');
        await Conversation.deleteOne({ conversationId: conversation.conversationId });
        await UserPreference.deleteOne({ userId: 'test-user' });
        await Workflow.deleteOne({ workflowId: workflow.workflowId });
        console.log('✅ Test data cleaned up\n');

        console.log('🎉 All database tests passed!\n');
        console.log('Your database is ready to use. You can now:');
        console.log('  1. Start the backend server: cd server && npm start');
        console.log('  2. Use the database API endpoints');
        console.log('  3. Integrate with your frontend application\n');

    } catch (error) {
        console.error('❌ Test failed:', error.message);
        console.error('\nError details:', error);
    } finally {
        // Disconnect from database
        await disconnectDB();
        console.log('Disconnected from MongoDB');
        process.exit(0);
    }
}

// Run tests
testDatabase();
