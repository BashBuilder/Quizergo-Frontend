import axios from "axios";

// Statuses that mean "the server is having trouble", not "your session is bad".
const TRANSIENT_STATUSES = new Set([408, 425, 429, 500, 502, 503, 504]);

/** True when a request failed for a reason that may clear up on its own. */
export function isTransientError(error: unknown): boolean {
  if (axios.isAxiosError(error)) {
    // No response: network error, timeout, DNS failure, server unreachable.
    if (!error.response) return true;
    return TRANSIENT_STATUSES.has(error.response.status);
  }
  const cause = (error as { cause?: unknown } | null)?.cause;
  return cause ? isTransientError(cause) : false;
}

/** True when the request never reached the server (offline or unreachable). */
export function isNetworkError(error: unknown): boolean {
  return axios.isAxiosError(error) && !error.response;
}
