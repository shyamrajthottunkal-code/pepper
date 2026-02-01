const BaseHandler = require('./BaseHandler');
const Workflow = require('../models/Workflow');
const axios = require('axios');

/**
 * Workflow Handler - Triggers n8n workflows
 */
class WorkflowHandler extends BaseHandler {
    canHandle(context) {
        return context.intent === 'workflow';
    }

    async process(context) {
        const { message, userId, entities } = context;

        try {
            // Find matching workflow
            const workflows = await Workflow.find({
                userId,
                status: 'active',
            });

            if (workflows.length === 0) {
                return {
                    handled: true,
                    success: false,
                    message: "You don't have any active workflows set up yet. Would you like me to help you create one?",
                };
            }

            // Try to match workflow by name or trigger
            const action = entities.action || message;
            const matchedWorkflow = this.findMatchingWorkflow(workflows, action);

            if (!matchedWorkflow) {
                const workflowList = workflows.map(w => `• ${w.name}`).join('\n');
                return {
                    handled: true,
                    success: false,
                    message: `I couldn't find a matching workflow. Available workflows:\n${workflowList}`,
                };
            }

            // Trigger the workflow
            const result = await this.triggerWorkflow(matchedWorkflow, message);

            return {
                handled: true,
                success: true,
                message: `✅ Triggered workflow: "${matchedWorkflow.name}"\n${result.message}`,
                data: {
                    workflow: {
                        id: matchedWorkflow.workflowId,
                        name: matchedWorkflow.name,
                        status: result.status,
                    },
                },
            };
        } catch (error) {
            console.error('Workflow execution error:', error);
            return {
                handled: true,
                success: false,
                message: `Failed to trigger workflow: ${error.message}`,
            };
        }
    }

    /**
     * Find matching workflow based on message
     * @param {Array} workflows - Available workflows
     * @param {string} action - Action description
     * @returns {Object|null} Matched workflow
     */
    findMatchingWorkflow(workflows, action) {
        const lower = action.toLowerCase();

        // Try exact name match first
        for (const workflow of workflows) {
            if (lower.includes(workflow.name.toLowerCase())) {
                return workflow;
            }
        }

        // Try trigger match
        for (const workflow of workflows) {
            if (workflow.triggers && workflow.triggers.length > 0) {
                for (const trigger of workflow.triggers) {
                    if (lower.includes(trigger.toLowerCase())) {
                        return workflow;
                    }
                }
            }
        }

        // Return first workflow if only one exists
        if (workflows.length === 1) {
            return workflows[0];
        }

        return null;
    }

    /**
     * Trigger n8n workflow
     * @param {Object} workflow - Workflow to trigger
     * @param {string} message - User message
     * @returns {Promise<Object>} Execution result
     */
    async triggerWorkflow(workflow, message) {
        const startTime = Date.now();

        try {
            // If n8nWorkflowId exists, trigger via n8n webhook
            if (workflow.n8nWorkflowId && process.env.N8N_WEBHOOK_URL) {
                const webhookUrl = `${process.env.N8N_WEBHOOK_URL}/${workflow.n8nWorkflowId}`;

                const response = await axios.post(webhookUrl, {
                    message,
                    workflowId: workflow.workflowId,
                    timestamp: new Date().toISOString(),
                });

                const duration = Date.now() - startTime;
                await workflow.recordExecution('success', duration);

                return {
                    status: 'success',
                    message: 'Workflow executed successfully',
                    data: response.data,
                };
            }

            // Simulate workflow execution if no n8n integration
            const duration = Date.now() - startTime;
            await workflow.recordExecution('success', duration);

            return {
                status: 'success',
                message: 'Workflow triggered (simulated - configure N8N_WEBHOOK_URL for actual execution)',
            };
        } catch (error) {
            const duration = Date.now() - startTime;
            await workflow.recordExecution('failed', duration, error.message);
            throw error;
        }
    }
}

module.exports = WorkflowHandler;
