import { AsyncLocalStorage } from "node:async_hooks";
/** Per-request context that survives await boundaries (request id, user id). */
export const requestContext = new AsyncLocalStorage();
export const currentRequestId = () => requestContext.getStore()?.requestId;
export const currentUserId = () => requestContext.getStore()?.userId;
