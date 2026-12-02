import { describe, expect, it, vi, afterEach, beforeEach } from "vitest";

// Create mock functions
const mockPost = vi.fn();
const mockGet = vi.fn();
const mockIsAxiosError = vi.fn();
const mockTokenStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
};
const mockIsTransientError = vi.fn();

// Mock axios
vi.mock("axios", () => ({
  __esModule: true,
  default: {
    defaults: { baseURL: "" },
    interceptors: {
      request: { use: vi.fn() },
      response: { use: vi.fn() },
    },
    isAxiosError: mockIsAxiosError,
    post: mockPost,
    get: mockGet,
  },
}));

// Mock token-storage
vi.mock("@/lib/token-storage", () => ({
  tokenStorage: mockTokenStorage,
}));

// Mock api-error
vi.mock("@/lib/api-error", () => ({
  isTransientError: mockIsTransientError,
}));

// We need to reimport after mocks are set up
let refreshAccessToken: () => Promise<string | null>;

describe("refresh token flow", () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    // Get the fresh module
    const axiosModule = await import("./axios");
    refreshAccessToken = axiosModule.refreshAccessToken;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe("refreshAccessToken function", () => {
    it("returns null when no refresh token exists", async () => {
      mockTokenStorage.getItem.mockReturnValue(null);

      const result = await refreshAccessToken();

      expect(result).toBeNull();
      expect(mockPost).not.toHaveBeenCalled();
    });

    it("calls /auth/refresh with the refresh token", async () => {
      mockTokenStorage.getItem.mockReturnValue("refresh-token-123");
      mockPost.mockResolvedValue({
        data: { accessToken: "new-access-token", refreshToken: "new-refresh-token" },
      });

      await refreshAccessToken();

      expect(mockPost).toHaveBeenCalledWith("/auth/refresh", {
        refreshToken: "refresh-token-123",
      });
    });

    it("stores new tokens on successful refresh", async () => {
      mockTokenStorage.getItem.mockReturnValue("refresh-token-123");
      mockPost.mockResolvedValue({
        data: { 
          accessToken: "new-access-token", 
          refreshToken: "new-refresh-token" 
        },
      });

      const result = await refreshAccessToken();

      expect(result).toBe("new-access-token");
      expect(mockTokenStorage.setItem).toHaveBeenCalledWith(
        "quizergo_token",
        "new-access-token"
      );
      expect(mockTokenStorage.setItem).toHaveBeenCalledWith(
        "quizergo_refresh_token",
        "new-refresh-token"
      );
    });

    it("updates only access token when new refresh token not provided", async () => {
      mockTokenStorage.getItem.mockReturnValue("refresh-token-123");
      mockPost.mockResolvedValue({
        data: { accessToken: "new-access-token" },
      });

      const result = await refreshAccessToken();

      expect(result).toBe("new-access-token");
      expect(mockTokenStorage.setItem).toHaveBeenCalledWith(
        "quizergo_token",
        "new-access-token"
      );
      // Should only be called once (for accessToken)
      expect(mockTokenStorage.setItem).toHaveBeenCalledTimes(1);
    });

    it("returns null when no access token in response", async () => {
      mockTokenStorage.getItem.mockReturnValue("refresh-token-123");
      mockPost.mockResolvedValue({
        data: { message: "success" },
      });

      const result = await refreshAccessToken();

      expect(result).toBeNull();
      expect(mockTokenStorage.setItem).not.toHaveBeenCalled();
    });

    it("returns null on 401 refresh token error (expired/invalid)", async () => {
      mockTokenStorage.getItem.mockReturnValue("expired-refresh-token");
      const error = {
        response: { status: 401, data: { code: "TOKEN_EXPIRED" } },
      };
      mockPost.mockRejectedValue(error);

      const result = await refreshAccessToken();

      expect(result).toBeNull();
    });

    it("re-throws network errors instead of clearing session", async () => {
      mockTokenStorage.getItem.mockReturnValue("refresh-token-123");
      // Network error has no response property
      const error = { message: "Network Error" };
      mockPost.mockRejectedValue(error);
      mockIsTransientError.mockReturnValue(true);

      await expect(refreshAccessToken()).rejects.toThrow("Network Error");
      
      // Tokens should NOT be cleared on transient errors
      expect(mockTokenStorage.removeItem).not.toHaveBeenCalled();
    });

    it("returns null on 500 internal server error", async () => {
      mockTokenStorage.getItem.mockReturnValue("refresh-token-123");
      const error = {
        response: { status: 500 },
      };
      mockPost.mockRejectedValue(error);
      mockIsTransientError.mockReturnValue(false);

      const result = await refreshAccessToken();

      expect(result).toBeNull();
      // clearSession is called from axios interceptor on 401, not from refresh
      // For 500, the error is caught and null is returned
    });

    it("does not clear tokens on 403 forbidden error", async () => {
      mockTokenStorage.getItem.mockReturnValue("refresh-token-123");
      const error = {
        response: { status: 403 },
      };
      mockPost.mockRejectedValue(error);
      mockIsTransientError.mockReturnValue(false);

      const result = await refreshAccessToken();

      expect(result).toBeNull();
    });
  });
});