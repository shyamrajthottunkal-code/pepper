/**
 * Base Handler for Chain of Responsibility Pattern
 * All handlers extend this class
 */
class BaseHandler {
    constructor() {
        this.nextHandler = null;
    }

    /**
     * Set the next handler in the chain
     * @param {BaseHandler} handler - Next handler
     * @returns {BaseHandler} The handler that was set
     */
    setNext(handler) {
        this.nextHandler = handler;
        return handler;
    }

    /**
     * Handle the request or pass to next handler
     * @param {Object} context - Request context
     * @returns {Promise<Object>} Handler result
     */
    async handle(context) {
        if (this.canHandle(context)) {
            return await this.process(context);
        }

        if (this.nextHandler) {
            return await this.nextHandler.handle(context);
        }

        // No handler could process the request
        return {
            handled: false,
            message: 'No handler could process this request',
        };
    }

    /**
     * Check if this handler can process the request
     * Must be implemented by subclasses
     * @param {Object} context - Request context
     * @returns {boolean} True if can handle
     */
    canHandle(context) {
        throw new Error('canHandle() must be implemented by subclass');
    }

    /**
     * Process the request
     * Must be implemented by subclasses
     * @param {Object} context - Request context
     * @returns {Promise<Object>} Processing result
     */
    async process(context) {
        throw new Error('process() must be implemented by subclass');
    }
}

module.exports = BaseHandler;
