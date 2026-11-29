const USER_CACHE_KEY = "quizergo_user";

// Cached profile so the signed-in UI still renders when the backend is
// unreachable. Never store anything secret here -- tokens stay in cookies.
export function readUserCache(): User | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = window.localStorage.getItem(USER_CACHE_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as User;
    return parsed && typeof parsed === "object" ? parsed : undefined;
  } catch {
    return undefined;
  }
}

export function writeUserCache(user: User): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(USER_CACHE_KEY, JSON.stringify(user));
  } catch {
    // storage full or blocked -- the app still works, just without cache
  }
}

export function clearUserCache(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(USER_CACHE_KEY);
  } catch {
    // ignore
  }
}
