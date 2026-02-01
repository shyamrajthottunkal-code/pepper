/**
 * Quick Demo - COR System
 * Simple demonstration of the Chain of Responsibility pattern
 */

const axios = require('axios');

const API_URL = 'http://localhost:4000/api';

async function demo() {
    console.log('🎯 PEPPER AI - Chain of Responsibility Demo\n');
    console.log('='.repeat(60));

    // Demo 1: Create a Reminder
    console.log('\n📅 Demo 1: Creating a Reminder');
    console.log('-'.repeat(60));
    try {
        const reminderResponse = await axios.post(`${API_URL}/chat`, {
            message: 'Remind me to call mom tomorrow at 5pm',
            userId: 'demo_user'
        });

        console.log(`✅ Intent Detected: ${reminderResponse.data.intent}`);
        console.log(`💬 PEPPER: ${reminderResponse.data.message}`);
        if (reminderResponse.data.data?.reminder) {
            const r = reminderResponse.data.data.reminder;
            console.log(`📋 Reminder ID: ${r.id}`);
            console.log(`⏰ Scheduled: ${new Date(r.scheduledTime).toLocaleString()}`);
        }
    } catch (error) {
        console.error('❌ Error:', error.message);
    }

    // Demo 2: Create a Task
    console.log('\n\n✅ Demo 2: Creating a Task');
    console.log('-'.repeat(60));
    try {
        const taskResponse = await axios.post(`${API_URL}/chat`, {
            message: 'Create a high priority task to review the quarterly report',
            userId: 'demo_user'
        });

        console.log(`✅ Intent Detected: ${taskResponse.data.intent}`);
        console.log(`💬 PEPPER: ${taskResponse.data.message}`);
        if (taskResponse.data.data?.task) {
            const t = taskResponse.data.data.task;
            console.log(`📋 Task ID: ${t.id}`);
            console.log(`🎯 Priority: ${t.priority}`);
            console.log(`📊 Status: ${t.status}`);
        }
    } catch (error) {
        console.error('❌ Error:', error.message);
    }

    // Demo 3: General Chat
    console.log('\n\n💬 Demo 3: General Conversation');
    console.log('-'.repeat(60));
    try {
        const chatResponse = await axios.post(`${API_URL}/chat`, {
            message: 'What can you help me with?',
            userId: 'demo_user'
        });

        console.log(`✅ Intent Detected: ${chatResponse.data.intent}`);
        console.log(`💬 PEPPER: ${chatResponse.data.message.substring(0, 200)}...`);
    } catch (error) {
        console.error('❌ Error:', error.message);
    }

    // Show created items
    console.log('\n\n📊 Summary of Created Items');
    console.log('='.repeat(60));

    try {
        const reminders = await axios.get(`${API_URL}/reminders/upcoming?userId=demo_user&limit=5`);
        console.log(`\n📅 Upcoming Reminders: ${reminders.data.length}`);
        reminders.data.forEach((r, i) => {
            console.log(`   ${i + 1}. ${r.title} - ${new Date(r.scheduledTime).toLocaleString()}`);
        });
    } catch (error) {
        console.error('Error fetching reminders:', error.message);
    }

    try {
        const tasks = await axios.get(`${API_URL}/tasks?userId=demo_user&status=todo&limit=5`);
        console.log(`\n✅ Active Tasks: ${tasks.data.length}`);
        tasks.data.forEach((t, i) => {
            console.log(`   ${i + 1}. ${t.title} (${t.priority} priority)`);
        });
    } catch (error) {
        console.error('Error fetching tasks:', error.message);
    }

    console.log('\n' + '='.repeat(60));
    console.log('🎉 Demo Complete!\n');
}

// Run demo
demo().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
});
