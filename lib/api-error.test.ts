import { AxiosError, AxiosHeaders } from "axios";
import { describe, expect, it } from "vitest";
import { isNetworkError, isTransientError } from "./api-error";

function axiosErrorWithStatus(status: number) {
  return new AxiosError("failed", "ERR_BAD_RESPONSE", undefined, undefined, {
    status,
    statusText: "",
    headers: new AxiosHeaders(),
    config: { headers: new AxiosHeaders() },
    data: {},
  });
}

describe("isTransientError", () => {
  it("treats a request that never reached the server as transient", () => {
    expect(isTransientError(new AxiosError("Network Error", "ERR_NETWORK"))).toBe(
      true,
    );
  });

  it("treats 5xx and rate limiting as transient", () => {
    expect(isTransientError(axiosErrorWithStatus(503))).toBe(true);
    expect(isTransientError(axiosErrorWithStatus(500))).toBe(true);
    expect(isTransientError(axiosErrorWithStatus(429))).toBe(true);
  });

  it("treats auth failures and bad requests as permanent", () => {
    expect(isTransientError(axiosErrorWithStatus(401))).toBe(false);
    expect(isTransientError(axiosErrorWithStatus(403))).toBe(false);
    expect(isTransientError(axiosErrorWithStatus(404))).toBe(false);
  });

  it("ignores non-axios errors", () => {
    expect(isTransientError(new Error("boom"))).toBe(false);
    expect(isTransientError(null)).toBe(false);
  });
});

describe("isNetworkError", () => {
  it("is true only when there is no response", () => {
    expect(isNetworkError(new AxiosError("Network Error", "ERR_NETWORK"))).toBe(
      true,
    );
    expect(isNetworkError(axiosErrorWithStatus(503))).toBe(false);
    expect(isNetworkError(new Error("boom"))).toBe(false);
  });
});
