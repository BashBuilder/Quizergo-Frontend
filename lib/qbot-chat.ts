const QBOT_CHAT_STORAGE_KEYS = [
  "qbotActiveConversation",
  "qbotLocalMessages",
] as const;

/**
 * Guest and account chats share the same session storage keys. Clear them when
 * the auth scope changes so conversations never leak across users.
 */
export function clearQbotChatStorage(): void {
  if (typeof window === "undefined") return;
  try {
    for (const key of QBOT_CHAT_STORAGE_KEYS) {
      window.sessionStorage.removeItem(key);
    }
  } catch {
    // Storage can be unavailable in private browsing; not worth blocking on.
  }
}
