// Simple event bus for handling application-wide events

const eventBus = (() => {
    const listeners = new Map();

    const subscribe = (event, callback) => {
        if (!listeners.has(event)) {
            listeners.set(event, new Set());
        }
        listeners.get(event).add(callback);

        // Return unsubscribe function
        return () => {
            listeners.get(event).delete(callback);
        };
    };

    const emit = (event) => {
        listeners.get(event)?.forEach(callback => callback());
    };

    return {
        subscribe,
        emit
    };
})();

export { eventBus };
