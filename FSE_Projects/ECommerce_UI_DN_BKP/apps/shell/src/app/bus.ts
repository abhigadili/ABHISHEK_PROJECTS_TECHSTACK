const m = new Map<string, Set<(p: unknown) => void>>();
export const bus = {
  emit: (e: string, p?: unknown) => m.get(e)?.forEach((cb) => cb(p)),
  on: (e: string, cb: (p: unknown) => void) => { if (!m.has(e)) m.set(e, new Set()); m.get(e)!.add(cb); return () => { m.get(e)!.delete(cb); }; },
};
