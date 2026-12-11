/** Express 5 forwards rejected promises from handlers to the error middleware by itself; this wrapper is for code paths that are NOT Express handlers
 *  (event listeners, socket handlers, timers) and for Express 4 style compatibility. */
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
export const safeListener =
  (logger, name, fn) =>
  async (...args) => {
    try {
      await fn(...args);
    } catch (e) {
      logger.error(`listener ${name} failed: ${e.message}`, { stack: e.stack });
    }
  };
