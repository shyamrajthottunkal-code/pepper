const express = require('express');
const { v4: uuidv4 } = require('uuid');
const Conversation = require('../models/Conversation');
const UserPreference = require('../models/UserPreference');
const Workflow = require('../models/Workflow');
const Reminder = require('../models/Reminder');
const Task = require('../models/Task');
const { sendMessageToGemini } = require('../services/gemini');
const HandlerChain = require('../handlers/HandlerChain');

const router = express.Router();

// Initialize handler chain
const handlerChain = new HandlerChain();

// ============================================
// CHAT API (Gemini AI + MongoDB + COR)
// ============================================

// Send a chat message and get AI response (with COR pattern)
router.post('/chat', async (req, res) => {
    try {
        const {
            message,
            conversationId,
            userId = 'default_user',
            title
        } = req.body;

        if (!message) {
            return res.status(400).json({ error: 'Message is required' });
        }

        let conversation;

        // Load or create conversation
        if (conversationId) {
            conversation = await Conversation.findOne({ conversationId });
            if (!conversation) {
                return res.status(404).json({ error: 'Conversation not found' });
            }
        } else {
            // Create new conversation
            conversation = new Conversation({
                conversationId: uuidv4(),
                userId,
                title: title || 'New Chat',
                messages: [],
            });
        }

        // Add user message to conversation
        await conversation.addMessage('user', message);

        // Process through COR handler chain
        const handlerResult = await handlerChain.process({
            message,
            userId,
            conversationId: conversation.conversationId,
            conversationHistory: conversation.messages,
        });

        // Get AI response from handler result
        const aiResponse = handlerResult.message || 'I encountered an error processing your request.';

        // Add AI response to conversation
        await conversation.addMessage('assistant', aiResponse);

        // Update conversation title if it's the first message
        if (conversation.messages.length === 2 && (!title || title === 'New Chat')) {
            // Generate title from first message (first 50 chars)
            conversation.title = message.substring(0, 50) + (message.length > 50 ? '...' : '');
            await conversation.save();
        }

        res.json({
            conversationId: conversation.conversationId,
            message: aiResponse,
            conversation: conversation,
            intent: handlerResult.intent,
            confidence: handlerResult.confidence,
            data: handlerResult.data,
        });
    } catch (error) {
        console.error('Error in chat endpoint:', error);
        res.status(500).json({
            error: 'Failed to process chat message',
            details: error.message
        });
    }
});


// ============================================
// CONVERSATION ROUTES
// ============================================

// Create a new conversation
router.post('/conversations', async (req, res) => {
    try {
        const { userId = 'default_user', title, messages = [], tags = [] } = req.body;

        const conversation = new Conversation({
            conversationId: uuidv4(),
            userId,
            title: title || 'New Conversation',
            messages,
            tags,
        });

        await conversation.save();
        res.status(201).json(conversation);
    } catch (error) {
        console.error('Error creating conversation:', error);
        res.status(500).json({ error: 'Failed to create conversation', details: error.message });
    }
});

// Get all conversations for a user
router.get('/conversations', async (req, res) => {
    try {
        const { userId = 'default_user', limit = 50, archived = false } = req.query;

        const conversations = await Conversation.find({
            userId,
            isArchived: archived === 'true'
        })
            .sort({ updatedAt: -1 })
            .limit(parseInt(limit));

        res.json(conversations);
    } catch (error) {
        console.error('Error fetching conversations:', error);
        res.status(500).json({ error: 'Failed to fetch conversations', details: error.message });
    }
});

// Get a specific conversation
router.get('/conversations/:id', async (req, res) => {
    try {
        const conversation = await Conversation.findOne({
            conversationId: req.params.id
        });

        if (!conversation) {
            return res.status(404).json({ error: 'Conversation not found' });
        }

        res.json(conversation);
    } catch (error) {
        console.error('Error fetching conversation:', error);
        res.status(500).json({ error: 'Failed to fetch conversation', details: error.message });
    }
});

// Update a conversation (add message, update title, etc.)
router.put('/conversations/:id', async (req, res) => {
    try {
        const { title, messages, tags, metadata } = req.body;

        const conversation = await Conversation.findOne({
            conversationId: req.params.id
        });

        if (!conversation) {
            return res.status(404).json({ error: 'Conversation not found' });
        }

        if (title) conversation.title = title;
        if (messages) conversation.messages = messages;
        if (tags) conversation.tags = tags;
        if (metadata) conversation.metadata = metadata;

        await conversation.save();
        res.json(conversation);
    } catch (error) {
        console.error('Error updating conversation:', error);
        res.status(500).json({ error: 'Failed to update conversation', details: error.message });
    }
});

// Add a message to a conversation
router.post('/conversations/:id/messages', async (req, res) => {
    try {
        const { role, content } = req.body;

        if (!role || !content) {
            return res.status(400).json({ error: 'Role and content are required' });
        }

        const conversation = await Conversation.findOne({
            conversationId: req.params.id
        });

        if (!conversation) {
            return res.status(404).json({ error: 'Conversation not found' });
        }

        await conversation.addMessage(role, content);
        res.json(conversation);
    } catch (error) {
        console.error('Error adding message:', error);
        res.status(500).json({ error: 'Failed to add message', details: error.message });
    }
});

// Archive a conversation
router.post('/conversations/:id/archive', async (req, res) => {
    try {
        const conversation = await Conversation.findOne({
            conversationId: req.params.id
        });

        if (!conversation) {
            return res.status(404).json({ error: 'Conversation not found' });
        }

        await conversation.archive();
        res.json(conversation);
    } catch (error) {
        console.error('Error archiving conversation:', error);
        res.status(500).json({ error: 'Failed to archive conversation', details: error.message });
    }
});

// Delete a conversation
router.delete('/conversations/:id', async (req, res) => {
    try {
        const result = await Conversation.deleteOne({
            conversationId: req.params.id
        });

        if (result.deletedCount === 0) {
            return res.status(404).json({ error: 'Conversation not found' });
        }

        res.json({ message: 'Conversation deleted successfully' });
    } catch (error) {
        console.error('Error deleting conversation:', error);
        res.status(500).json({ error: 'Failed to delete conversation', details: error.message });
    }
});

// ============================================
// USER PREFERENCE ROUTES
// ============================================

// Get user preferences
router.get('/preferences/:userId', async (req, res) => {
    try {
        const preference = await UserPreference.findOrCreate(req.params.userId);
        res.json(preference);
    } catch (error) {
        console.error('Error fetching preferences:', error);
        res.status(500).json({ error: 'Failed to fetch preferences', details: error.message });
    }
});

// Update user preferences
router.put('/preferences/:userId', async (req, res) => {
    try {
        const { theme, settings, integrations, customPrompts } = req.body;

        let preference = await UserPreference.findOne({ userId: req.params.userId });

        if (!preference) {
            preference = new UserPreference({ userId: req.params.userId });
        }

        if (theme) preference.theme = theme;
        if (settings) preference.settings = { ...preference.settings, ...settings };
        if (integrations) preference.integrations = { ...preference.integrations, ...integrations };
        if (customPrompts) preference.customPrompts = customPrompts;

        await preference.save();
        res.json(preference);
    } catch (error) {
        console.error('Error updating preferences:', error);
        res.status(500).json({ error: 'Failed to update preferences', details: error.message });
    }
});

// Add custom prompt
router.post('/preferences/:userId/prompts', async (req, res) => {
    try {
        const { name, prompt, category } = req.body;

        if (!name || !prompt) {
            return res.status(400).json({ error: 'Name and prompt are required' });
        }

        const preference = await UserPreference.findOrCreate(req.params.userId);
        await preference.addCustomPrompt(name, prompt, category);

        res.json(preference);
    } catch (error) {
        console.error('Error adding custom prompt:', error);
        res.status(500).json({ error: 'Failed to add custom prompt', details: error.message });
    }
});

// ============================================
// WORKFLOW ROUTES
// ============================================

// Create a new workflow
router.post('/workflows', async (req, res) => {
    try {
        const {
            userId = 'default_user',
            name,
            description,
            n8nWorkflowId,
            configuration,
            triggers,
            tags
        } = req.body;

        if (!name) {
            return res.status(400).json({ error: 'Workflow name is required' });
        }

        const workflow = new Workflow({
            workflowId: uuidv4(),
            userId,
            name,
            description,
            n8nWorkflowId,
            configuration,
            triggers,
            tags,
        });

        await workflow.save();
        res.status(201).json(workflow);
    } catch (error) {
        console.error('Error creating workflow:', error);
        res.status(500).json({ error: 'Failed to create workflow', details: error.message });
    }
});

// Get all workflows for a user
router.get('/workflows', async (req, res) => {
    try {
        const { userId = 'default_user', status, tag } = req.query;

        let query = { userId };
        if (status) query.status = status;
        if (tag) query.tags = tag;

        const workflows = await Workflow.find(query).sort({ updatedAt: -1 });
        res.json(workflows);
    } catch (error) {
        console.error('Error fetching workflows:', error);
        res.status(500).json({ error: 'Failed to fetch workflows', details: error.message });
    }
});

// Get a specific workflow
router.get('/workflows/:id', async (req, res) => {
    try {
        const workflow = await Workflow.findOne({ workflowId: req.params.id });

        if (!workflow) {
            return res.status(404).json({ error: 'Workflow not found' });
        }

        res.json(workflow);
    } catch (error) {
        console.error('Error fetching workflow:', error);
        res.status(500).json({ error: 'Failed to fetch workflow', details: error.message });
    }
});

// Update a workflow
router.put('/workflows/:id', async (req, res) => {
    try {
        const { name, description, status, configuration, triggers, tags } = req.body;

        const workflow = await Workflow.findOne({ workflowId: req.params.id });

        if (!workflow) {
            return res.status(404).json({ error: 'Workflow not found' });
        }

        if (name) workflow.name = name;
        if (description !== undefined) workflow.description = description;
        if (status) workflow.status = status;
        if (configuration) workflow.configuration = configuration;
        if (triggers) workflow.triggers = triggers;
        if (tags) workflow.tags = tags;

        await workflow.save();
        res.json(workflow);
    } catch (error) {
        console.error('Error updating workflow:', error);
        res.status(500).json({ error: 'Failed to update workflow', details: error.message });
    }
});

// Activate/Deactivate workflow
router.post('/workflows/:id/:action', async (req, res) => {
    try {
        const { action } = req.params;

        if (!['activate', 'deactivate'].includes(action)) {
            return res.status(400).json({ error: 'Invalid action. Use activate or deactivate' });
        }

        const workflow = await Workflow.findOne({ workflowId: req.params.id });

        if (!workflow) {
            return res.status(404).json({ error: 'Workflow not found' });
        }

        if (action === 'activate') {
            await workflow.activate();
        } else {
            await workflow.deactivate();
        }

        res.json(workflow);
    } catch (error) {
        console.error(`Error ${req.params.action}ing workflow:`, error);
        res.status(500).json({ error: `Failed to ${req.params.action} workflow`, details: error.message });
    }
});

// Record workflow execution
router.post('/workflows/:id/executions', async (req, res) => {
    try {
        const { status, duration, error } = req.body;

        if (!status || !duration) {
            return res.status(400).json({ error: 'Status and duration are required' });
        }

        const workflow = await Workflow.findOne({ workflowId: req.params.id });

        if (!workflow) {
            return res.status(404).json({ error: 'Workflow not found' });
        }

        await workflow.recordExecution(status, duration, error);
        res.json(workflow);
    } catch (error) {
        console.error('Error recording execution:', error);
        res.status(500).json({ error: 'Failed to record execution', details: error.message });
    }
});

// Delete a workflow
router.delete('/workflows/:id', async (req, res) => {
    try {
        const result = await Workflow.deleteOne({ workflowId: req.params.id });

        if (result.deletedCount === 0) {
            return res.status(404).json({ error: 'Workflow not found' });
        }

        res.json({ message: 'Workflow deleted successfully' });
    } catch (error) {
        console.error('Error deleting workflow:', error);
        res.status(500).json({ error: 'Failed to delete workflow', details: error.message });
    }
});

// ============================================
// REMINDER ROUTES
// ============================================

// Get all reminders for a user
router.get('/reminders', async (req, res) => {
    try {
        const { userId = 'default_user', status, limit = 50 } = req.query;

        let query = { userId };
        if (status) query.status = status;

        const reminders = await Reminder.find(query)
            .sort({ scheduledTime: 1 })
            .limit(parseInt(limit));

        res.json(reminders);
    } catch (error) {
        console.error('Error fetching reminders:', error);
        res.status(500).json({ error: 'Failed to fetch reminders', details: error.message });
    }
});

// Get upcoming reminders
router.get('/reminders/upcoming', async (req, res) => {
    try {
        const { userId = 'default_user', limit = 10 } = req.query;
        const reminders = await Reminder.findUpcoming(userId, parseInt(limit));
        res.json(reminders);
    } catch (error) {
        console.error('Error fetching upcoming reminders:', error);
        res.status(500).json({ error: 'Failed to fetch upcoming reminders', details: error.message });
    }
});

// Get a specific reminder
router.get('/reminders/:id', async (req, res) => {
    try {
        const reminder = await Reminder.findOne({ reminderId: req.params.id });
        if (!reminder) {
            return res.status(404).json({ error: 'Reminder not found' });
        }
        res.json(reminder);
    } catch (error) {
        console.error('Error fetching reminder:', error);
        res.status(500).json({ error: 'Failed to fetch reminder', details: error.message });
    }
});

// Update a reminder
router.put('/reminders/:id', async (req, res) => {
    try {
        const { title, description, scheduledTime, status } = req.body;
        const reminder = await Reminder.findOne({ reminderId: req.params.id });

        if (!reminder) {
            return res.status(404).json({ error: 'Reminder not found' });
        }

        if (title) reminder.title = title;
        if (description) reminder.description = description;
        if (scheduledTime) reminder.scheduledTime = new Date(scheduledTime);
        if (status) reminder.status = status;

        await reminder.save();
        res.json(reminder);
    } catch (error) {
        console.error('Error updating reminder:', error);
        res.status(500).json({ error: 'Failed to update reminder', details: error.message });
    }
});

// Complete a reminder
router.post('/reminders/:id/complete', async (req, res) => {
    try {
        const reminder = await Reminder.findOne({ reminderId: req.params.id });
        if (!reminder) {
            return res.status(404).json({ error: 'Reminder not found' });
        }
        await reminder.complete();
        res.json(reminder);
    } catch (error) {
        console.error('Error completing reminder:', error);
        res.status(500).json({ error: 'Failed to complete reminder', details: error.message });
    }
});

// Cancel a reminder
router.post('/reminders/:id/cancel', async (req, res) => {
    try {
        const reminder = await Reminder.findOne({ reminderId: req.params.id });
        if (!reminder) {
            return res.status(404).json({ error: 'Reminder not found' });
        }
        await reminder.cancel();
        res.json(reminder);
    } catch (error) {
        console.error('Error cancelling reminder:', error);
        res.status(500).json({ error: 'Failed to cancel reminder', details: error.message });
    }
});

// Delete a reminder
router.delete('/reminders/:id', async (req, res) => {
    try {
        const result = await Reminder.deleteOne({ reminderId: req.params.id });
        if (result.deletedCount === 0) {
            return res.status(404).json({ error: 'Reminder not found' });
        }
        res.json({ message: 'Reminder deleted successfully' });
    } catch (error) {
        console.error('Error deleting reminder:', error);
        res.status(500).json({ error: 'Failed to delete reminder', details: error.message });
    }
});

// ============================================
// TASK ROUTES
// ============================================

// Get all tasks for a user
router.get('/tasks', async (req, res) => {
    try {
        const { userId = 'default_user', status, priority, limit = 50 } = req.query;

        let query = { userId };
        if (status) query.status = status;
        if (priority) query.priority = priority;

        const tasks = await Task.find(query)
            .sort({ createdAt: -1 })
            .limit(parseInt(limit));

        res.json(tasks);
    } catch (error) {
        console.error('Error fetching tasks:', error);
        res.status(500).json({ error: 'Failed to fetch tasks', details: error.message });
    }
});

// Get upcoming tasks
router.get('/tasks/upcoming', async (req, res) => {
    try {
        const { userId = 'default_user', limit = 10 } = req.query;
        const tasks = await Task.findUpcoming(userId, parseInt(limit));
        res.json(tasks);
    } catch (error) {
        console.error('Error fetching upcoming tasks:', error);
        res.status(500).json({ error: 'Failed to fetch upcoming tasks', details: error.message });
    }
});

// Get overdue tasks
router.get('/tasks/overdue', async (req, res) => {
    try {
        const { userId = 'default_user' } = req.query;
        const tasks = await Task.findOverdue(userId);
        res.json(tasks);
    } catch (error) {
        console.error('Error fetching overdue tasks:', error);
        res.status(500).json({ error: 'Failed to fetch overdue tasks', details: error.message });
    }
});

// Get a specific task
router.get('/tasks/:id', async (req, res) => {
    try {
        const task = await Task.findOne({ taskId: req.params.id });
        if (!task) {
            return res.status(404).json({ error: 'Task not found' });
        }
        res.json(task);
    } catch (error) {
        console.error('Error fetching task:', error);
        res.status(500).json({ error: 'Failed to fetch task', details: error.message });
    }
});

// Update a task
router.put('/tasks/:id', async (req, res) => {
    try {
        const { title, description, status, priority, dueDate } = req.body;
        const task = await Task.findOne({ taskId: req.params.id });

        if (!task) {
            return res.status(404).json({ error: 'Task not found' });
        }

        if (title) task.title = title;
        if (description) task.description = description;
        if (status) task.status = status;
        if (priority) task.priority = priority;
        if (dueDate) task.dueDate = new Date(dueDate);

        await task.save();
        res.json(task);
    } catch (error) {
        console.error('Error updating task:', error);
        res.status(500).json({ error: 'Failed to update task', details: error.message });
    }
});

// Complete a task
router.post('/tasks/:id/complete', async (req, res) => {
    try {
        const task = await Task.findOne({ taskId: req.params.id });
        if (!task) {
            return res.status(404).json({ error: 'Task not found' });
        }
        await task.complete();
        res.json(task);
    } catch (error) {
        console.error('Error completing task:', error);
        res.status(500).json({ error: 'Failed to complete task', details: error.message });
    }
});

// Delete a task
router.delete('/tasks/:id', async (req, res) => {
    try {
        const result = await Task.deleteOne({ taskId: req.params.id });
        if (result.deletedCount === 0) {
            return res.status(404).json({ error: 'Task not found' });
        }
        res.json({ message: 'Task deleted successfully' });
    } catch (error) {
        console.error('Error deleting task:', error);
        res.status(500).json({ error: 'Failed to delete task', details: error.message });
    }
});

module.exports = router;
