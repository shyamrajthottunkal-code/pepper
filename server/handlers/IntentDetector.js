const { GoogleGenerativeAI } = require('@google/generative-ai');

/**
 * Intent Detector - Uses Gemini to classify user intent
 */
class IntentDetector {
    constructor() {
        const API_KEY = process.env.GEMINI_API_KEY;
        if (!API_KEY) {
            console.warn('⚠️  GEMINI_API_KEY not found for Intent Detection');
        }
        this.genAI = API_KEY ? new GoogleGenerativeAI(API_KEY) : null;
        this.model = this.genAI ? this.genAI.getGenerativeModel({ model: 'gemini-pro' }) : null;
    }

    /**
     * Detect intent from user message
     * @param {string} message - User message
     * @returns {Promise<Object>} Intent classification
     */
    async detectIntent(message) {
        // Fallback to keyword-based detection if no API key
        if (!this.model) {
            return this.keywordBasedDetection(message);
        }

        try {
            const prompt = `Analyze this user message and classify the intent. Return ONLY a JSON object with this exact format:
{
  "intent": "reminder|task|workflow|chat",
  "confidence": 0.0-1.0,
  "entities": {
    "title": "extracted title or description",
    "time": "extracted time/date if present",
    "priority": "low|medium|high if mentioned",
    "action": "specific action if workflow"
  }
}

User message: "${message}"

Rules:
- "reminder" if user wants to be reminded about something
- "task" if user wants to create a todo or task
- "workflow" if user wants to trigger automation or n8n workflow
- "chat" for general conversation or questions
- Extract time/date naturally (e.g., "tomorrow at 3pm", "in 2 hours", "next Monday")
- Be concise in extracted entities`;

            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();

            // Parse JSON response
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const intent = JSON.parse(jsonMatch[0]);
                return {
                    intent: intent.intent || 'chat',
                    confidence: intent.confidence || 0.5,
                    entities: intent.entities || {},
                };
            }
        } catch (error) {
            console.error('Intent detection error:', error);
        }

        // Fallback to keyword-based detection
        return this.keywordBasedDetection(message);
    }

    /**
     * Keyword-based intent detection (fallback)
     * @param {string} message - User message
     * @returns {Object} Intent classification
     */
    keywordBasedDetection(message) {
        const lower = message.toLowerCase();

        // Reminder keywords
        const reminderKeywords = ['remind', 'reminder', 'alert', 'notify', 'notification'];
        if (reminderKeywords.some(kw => lower.includes(kw))) {
            return {
                intent: 'reminder',
                confidence: 0.7,
                entities: this.extractEntities(message, 'reminder'),
            };
        }

        // Task keywords
        const taskKeywords = ['task', 'todo', 'to-do', 'to do', 'create task', 'add task'];
        if (taskKeywords.some(kw => lower.includes(kw))) {
            return {
                intent: 'task',
                confidence: 0.7,
                entities: this.extractEntities(message, 'task'),
            };
        }

        // Workflow keywords
        const workflowKeywords = ['workflow', 'automate', 'automation', 'trigger', 'run workflow'];
        if (workflowKeywords.some(kw => lower.includes(kw))) {
            return {
                intent: 'workflow',
                confidence: 0.7,
                entities: this.extractEntities(message, 'workflow'),
            };
        }

        // Default to chat
        return {
            intent: 'chat',
            confidence: 0.8,
            entities: {},
        };
    }

    /**
     * Extract basic entities from message
     * @param {string} message - User message
     * @param {string} intentType - Intent type
     * @returns {Object} Extracted entities
     */
    extractEntities(message, intentType) {
        const entities = {};

        // Extract priority
        const lower = message.toLowerCase();
        if (lower.includes('urgent') || lower.includes('asap')) {
            entities.priority = 'urgent';
        } else if (lower.includes('high priority')) {
            entities.priority = 'high';
        } else if (lower.includes('low priority')) {
            entities.priority = 'low';
        }

        // Extract basic time references
        const timePatterns = [
            /tomorrow/i,
            /today/i,
            /tonight/i,
            /next week/i,
            /next month/i,
            /in (\d+) (hour|minute|day|week)s?/i,
            /at (\d{1,2}):?(\d{2})?\s*(am|pm)?/i,
        ];

        for (const pattern of timePatterns) {
            const match = message.match(pattern);
            if (match) {
                entities.time = match[0];
                break;
            }
        }

        return entities;
    }
}

module.exports = IntentDetector;
