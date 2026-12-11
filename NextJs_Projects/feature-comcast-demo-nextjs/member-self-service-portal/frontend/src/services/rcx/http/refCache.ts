/**
 * Dedupe for reference reads the app repeats within one member load
 * (reward policies, streak policies, products, enums): the same collection
 * is fetched once per load, not two or three times. Nothing is kept
 * beyond a few seconds and nothing persists across reloads, on purpose -
 * the demo edits these in Nexus and expects the portal to show the change
 * on the very next load.
 *
 * Distinct URLs per collection also sidestep the browser's cache lock:
 * Chrome serialises concurrent requests to an identical URL.
 */
const TTL_MS = 5_000;
const entries = new Map<string, { at: number; promise: Promise<unknown> }>();

export function cachedGet<T>(url: string, init?: RequestInit, ttlMs = TTL_MS): Promise<T> {
  const now = Date.now();
  const hit = entries.get(url);
  if (hit && now - hit.at < ttlMs) return hit.promise as Promise<T>;
  const promise = fetch(url, init)
    .then((res) => {
      if (!res.ok) throw new Error(`RCX ${res.status} ${res.statusText} - ${url}`);
      return res.json() as Promise<T>;
    })
    .catch((err) => { entries.delete(url); throw err; });
  entries.set(url, { at: now, promise });
  return promise;
}

/** Forget everything cached: the next read of any collection goes to the API. */
export function clearRefCache(): void {
  entries.clear();
}
