/**
 * Database API Service
 * Frontend service for interacting with the database API
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

// ============================================
// CHAT API (Gemini AI + MongoDB)
// ============================================

/**
 * Send a chat message and get AI response
 * @param {string} message - User message
 * @param {string} conversationId - Optional conversation ID
 * @param {string} userId - User ID
 * @returns {Promise<Object>} Chat response with conversation data
 */
export async function sendChatMessage(message, conversationId = null, userId = 'default_user') {
    const response = await fetch(`${API_BASE_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, conversationId, userId }),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to send chat message');
    }

    return response.json();
}


// ============================================
// CONVERSATION API
// ============================================

/**
 * Create a new conversation
 * @param {Object} data - Conversation data
 * @param {string} data.userId - User ID
 * @param {string} data.title - Conversation title
 * @param {Array} data.messages - Initial messages
 * @param {Array} data.tags - Tags
 * @returns {Promise<Object>} Created conversation
 */
export async function createConversation(data) {
    const response = await fetch(`${API_BASE_URL}/conversations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create conversation');
    }

    return response.json();
}

/**
 * Get all conversations for a user
 * @param {string} userId - User ID
 * @param {Object} options - Query options
 * @returns {Promise<Array>} List of conversations
 */
export async function getConversations(userId = 'default_user', options = {}) {
    const params = new URLSearchParams({
        userId,
        ...options,
    });

    const response = await fetch(`${API_BASE_URL}/conversations?${params}`);

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to fetch conversations');
    }

    return response.json();
}

/**
 * Get a specific conversation by ID
 * @param {string} conversationId - Conversation ID
 * @returns {Promise<Object>} Conversation data
 */
export async function getConversation(conversationId) {
    const response = await fetch(`${API_BASE_URL}/conversations/${conversationId}`);

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to fetch conversation');
    }

    return response.json();
}

/**
 * Update a conversation
 * @param {string} conversationId - Conversation ID
 * @param {Object} updates - Updates to apply
 * @returns {Promise<Object>} Updated conversation
 */
export async function updateConversation(conversationId, updates) {
    const response = await fetch(`${API_BASE_URL}/conversations/${conversationId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update conversation');
    }

    return response.json();
}

/**
 * Add a message to a conversation
 * @param {string} conversationId - Conversation ID
 * @param {string} role - Message role (user/assistant/system)
 * @param {string} content - Message content
 * @returns {Promise<Object>} Updated conversation
 */
export async function addMessage(conversationId, role, content) {
    const response = await fetch(`${API_BASE_URL}/conversations/${conversationId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, content }),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to add message');
    }

    return response.json();
}

/**
 * Archive a conversation
 * @param {string} conversationId - Conversation ID
 * @returns {Promise<Object>} Archived conversation
 */
export async function archiveConversation(conversationId) {
    const response = await fetch(`${API_BASE_URL}/conversations/${conversationId}/archive`, {
        method: 'POST',
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to archive conversation');
    }

    return response.json();
}

/**
 * Delete a conversation
 * @param {string} conversationId - Conversation ID
 * @returns {Promise<Object>} Success message
 */
export async function deleteConversation(conversationId) {
    const response = await fetch(`${API_BASE_URL}/conversations/${conversationId}`, {
        method: 'DELETE',
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete conversation');
    }

    return response.json();
}

// ============================================
// USER PREFERENCES API
// ============================================

/**
 * Get user preferences
 * @param {string} userId - User ID
 * @returns {Promise<Object>} User preferences
 */
export async function getUserPreferences(userId = 'default_user') {
    const response = await fetch(`${API_BASE_URL}/preferences/${userId}`);

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to fetch preferences');
    }

    return response.json();
}

/**
 * Update user preferences
 * @param {string} userId - User ID
 * @param {Object} updates - Preference updates
 * @returns {Promise<Object>} Updated preferences
 */
export async function updateUserPreferences(userId = 'default_user', updates) {
    const response = await fetch(`${API_BASE_URL}/preferences/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update preferences');
    }

    return response.json();
}

/**
 * Add a custom prompt
 * @param {string} userId - User ID
 * @param {string} name - Prompt name
 * @param {string} prompt - Prompt text
 * @param {string} category - Prompt category
 * @returns {Promise<Object>} Updated preferences
 */
export async function addCustomPrompt(userId = 'default_user', name, prompt, category = 'general') {
    const response = await fetch(`${API_BASE_URL}/preferences/${userId}/prompts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, prompt, category }),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to add custom prompt');
    }

    return response.json();
}

// ============================================
// WORKFLOW API
// ============================================

/**
 * Create a new workflow
 * @param {Object} data - Workflow data
 * @returns {Promise<Object>} Created workflow
 */
export async function createWorkflow(data) {
    const response = await fetch(`${API_BASE_URL}/workflows`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create workflow');
    }

    return response.json();
}

/**
 * Get all workflows for a user
 * @param {string} userId - User ID
 * @param {Object} filters - Query filters
 * @returns {Promise<Array>} List of workflows
 */
export async function getWorkflows(userId = 'default_user', filters = {}) {
    const params = new URLSearchParams({
        userId,
        ...filters,
    });

    const response = await fetch(`${API_BASE_URL}/workflows?${params}`);

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to fetch workflows');
    }

    return response.json();
}

/**
 * Get a specific workflow by ID
 * @param {string} workflowId - Workflow ID
 * @returns {Promise<Object>} Workflow data
 */
export async function getWorkflow(workflowId) {
    const response = await fetch(`${API_BASE_URL}/workflows/${workflowId}`);

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to fetch workflow');
    }

    return response.json();
}

/**
 * Update a workflow
 * @param {string} workflowId - Workflow ID
 * @param {Object} updates - Updates to apply
 * @returns {Promise<Object>} Updated workflow
 */
export async function updateWorkflow(workflowId, updates) {
    const response = await fetch(`${API_BASE_URL}/workflows/${workflowId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update workflow');
    }

    return response.json();
}

/**
 * Activate a workflow
 * @param {string} workflowId - Workflow ID
 * @returns {Promise<Object>} Updated workflow
 */
export async function activateWorkflow(workflowId) {
    const response = await fetch(`${API_BASE_URL}/workflows/${workflowId}/activate`, {
        method: 'POST',
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to activate workflow');
    }

    return response.json();
}

/**
 * Deactivate a workflow
 * @param {string} workflowId - Workflow ID
 * @returns {Promise<Object>} Updated workflow
 */
export async function deactivateWorkflow(workflowId) {
    const response = await fetch(`${API_BASE_URL}/workflows/${workflowId}/deactivate`, {
        method: 'POST',
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to deactivate workflow');
    }

    return response.json();
}

/**
 * Record a workflow execution
 * @param {string} workflowId - Workflow ID
 * @param {string} status - Execution status
 * @param {number} duration - Execution duration in ms
 * @param {string} error - Error message if failed
 * @returns {Promise<Object>} Updated workflow
 */
export async function recordWorkflowExecution(workflowId, status, duration, error = null) {
    const response = await fetch(`${API_BASE_URL}/workflows/${workflowId}/executions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, duration, error }),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to record execution');
    }

    return response.json();
}

/**
 * Delete a workflow
 * @param {string} workflowId - Workflow ID
 * @returns {Promise<Object>} Success message
 */
export async function deleteWorkflow(workflowId) {
    const response = await fetch(`${API_BASE_URL}/workflows/${workflowId}`, {
        method: 'DELETE',
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete workflow');
    }

    return response.json();
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Check if the database API is available
 * @returns {Promise<boolean>} True if API is available
 */
export async function checkDatabaseConnection() {
    try {
        const response = await fetch(`${API_BASE_URL.replace('/api', '')}/`);
        return response.ok;
    } catch (error) {
        console.error('Database API not available:', error);
        return false;
    }
}

// ============================================
// REMINDER API
// ============================================

/**
 * Get all reminders for a user
 * @param {string} userId - User ID
 * @param {Object} filters - Query filters
 * @returns {Promise<Array>} List of reminders
 */
export async function getReminders(userId = 'default_user', filters = {}) {
    const params = new URLSearchParams({
        userId,
        ...filters,
    });

    const response = await fetch(`${API_BASE_URL}/reminders?${params}`);

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to fetch reminders');
    }

    return response.json();
}

/**
 * Get upcoming reminders
 * @param {string} userId - User ID
 * @param {number} limit - Number of reminders to fetch
 * @returns {Promise<Array>} Upcoming reminders
 */
export async function getUpcomingReminders(userId = 'default_user', limit = 10) {
    const params = new URLSearchParams({ userId, limit });
    const response = await fetch(`${API_BASE_URL}/reminders/upcoming?${params}`);

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to fetch upcoming reminders');
    }

    return response.json();
}

/**
 * Complete a reminder
 * @param {string} reminderId - Reminder ID
 * @returns {Promise<Object>} Updated reminder
 */
export async function completeReminder(reminderId) {
    const response = await fetch(`${API_BASE_URL}/reminders/${reminderId}/complete`, {
        method: 'POST',
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to complete reminder');
    }

    return response.json();
}

/**
 * Cancel a reminder
 * @param {string} reminderId - Reminder ID
 * @returns {Promise<Object>} Updated reminder
 */
export async function cancelReminder(reminderId) {
    const response = await fetch(`${API_BASE_URL}/reminders/${reminderId}/cancel`, {
        method: 'POST',
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to cancel reminder');
    }

    return response.json();
}

// ============================================
// TASK API
// ============================================

/**
 * Get all tasks for a user
 * @param {string} userId - User ID
 * @param {Object} filters - Query filters
 * @returns {Promise<Array>} List of tasks
 */
export async function getTasks(userId = 'default_user', filters = {}) {
    const params = new URLSearchParams({
        userId,
        ...filters,
    });

    const response = await fetch(`${API_BASE_URL}/tasks?${params}`);

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to fetch tasks');
    }

    return response.json();
}

/**
 * Get upcoming tasks
 * @param {string} userId - User ID
 * @param {number} limit - Number of tasks to fetch
 * @returns {Promise<Array>} Upcoming tasks
 */
export async function getUpcomingTasks(userId = 'default_user', limit = 10) {
    const params = new URLSearchParams({ userId, limit });
    const response = await fetch(`${API_BASE_URL}/tasks/upcoming?${params}`);

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to fetch upcoming tasks');
    }

    return response.json();
}

/**
 * Complete a task
 * @param {string} taskId - Task ID
 * @returns {Promise<Object>} Updated task
 */
export async function completeTask(taskId) {
    const response = await fetch(`${API_BASE_URL}/tasks/${taskId}/complete`, {
        method: 'POST',
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to complete task');
    }

    return response.json();
}
