import { useSyncExternalStore, useCallback } from 'react';
import { demoBackend } from '@/services/rcx';

/**
 * Re-renders whenever the mock backend mutates (a benefit is created, an event
 * is ingested, inventory changes). In http mode this is inert and the app falls
 * back to React Query's normal invalidation.
 */
export function useRcxRevision(): number {
  const subscribe = useCallback((cb: () => void) => {
    if (!demoBackend) return () => {};
    return demoBackend.subscribe(cb);
  }, []);
  const getSnapshot = useCallback(() => demoBackend?.revision ?? 0, []);
  return useSyncExternalStore(subscribe, getSnapshot, () => 0);
}
