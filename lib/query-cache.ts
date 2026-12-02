const CACHE_PREFIX = "quizergo_cache:";

/** How long a cached response is served before a background refetch. */
export const QUERY_CACHE_TTL = 24 * 60 * 60 * 1000;

export interface CachedQuery<T> {
  data: T;
  savedAt: number;
}

/**
 * Persisted copy of a GET response. Public reference data (subjects, topics,
 * years) changes rarely, so the page can render from this before the network
 * answers. Never put secrets or user-specific rows here.
 */
export function readQueryCache<T>(key: string): CachedQuery<T> | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = window.localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as CachedQuery<T>;
    if (!parsed || typeof parsed.savedAt !== "number") return undefined;
    return parsed;
  } catch {
    return undefined;
  }
}

export function writeQueryCache<T>(key: string, data: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      CACHE_PREFIX + key,
      JSON.stringify({ data, savedAt: Date.now() } satisfies CachedQuery<T>),
    );
  } catch {
    // Storage full or blocked -- the app still works without the cache.
  }
}
