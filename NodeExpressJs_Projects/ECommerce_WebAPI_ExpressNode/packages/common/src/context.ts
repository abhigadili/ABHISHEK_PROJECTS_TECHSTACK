import { AsyncLocalStorage } from 'node:async_hooks';
import { randomUUID } from 'node:crypto';

/** Request-scoped context (correlation id, user) carried through async calls with AsyncLocalStorage. */
export interface RequestContext { correlationId: string; userId?: string }
export const als = new AsyncLocalStorage<RequestContext>();
export const currentContext = () => als.getStore();
export const correlationId = () => als.getStore()?.correlationId;
export const newCorrelationId = () => randomUUID().replace(/-/g, '');
export const runWithContext = <T>(ctx: RequestContext, fn: () => T) => als.run(ctx, fn);
