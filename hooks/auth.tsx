"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
  type ReactNode,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getMe,
  login as loginRequest,
  register as registerRequest,
  verifyOtp as verifyOtpRequest,
  resendOtp as resendOtpRequest,
  forgotPassword as forgotPasswordRequest,
  resetPassword as resetPasswordRequest,
  logoutRequest,
  exchangeGoogleTicket,
  type LoginResponse,
  type RegisterResponse,
  type PendingVerificationError,
} from "@/services/auth.service";
import { tokenStorage } from "@/lib/token-storage";
import { isNetworkError, isTransientError } from "@/lib/api-error";
import {
  clearUserCache,
  readUserCache,
  writeUserCache,
} from "@/lib/user-cache";
import { clearQbotChatStorage } from "@/lib/qbot-chat";
import { TOKEN_KEY, REFRESH_KEY } from "@/data/auth.constants";

interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

interface ResetPasswordPayload {
  email: string;
  otp: string;
  newPassword: string;
  confirmPassword: string;
}

interface AuthContextValue {
  user: User | undefined;
  isLoading: boolean;
  isAuthenticated: boolean;
  /** A token is present, even if the session could not be verified yet. */
  hasSession: boolean;
  /** Backend answered with 5xx/429, so the session is intact but unusable. */
  isServiceUnavailable: boolean;
  /** Backend unreachable or browser offline. */
  isOffline: boolean;
  error: unknown;
  retryAuth: () => void;
  login: (
    email: string,
    password: string,
  ) => Promise<LoginResponse>;
  /** Completes the Google redirect flow with its one-time ticket. */
  loginWithGoogle: (ticket: string) => Promise<LoginResponse>;
  register: (
    payload: RegisterPayload,
  ) => Promise<RegisterResponse>;
  verifyOtp: (email: string, otp: string) => Promise<{ message: string }>;
  resendOtp: (email: string) => Promise<{ message: string }>;
  forgotPassword: (email: string) => Promise<{ message: string }>;
  resetPassword: (
    payload: ResetPasswordPayload,
  ) => Promise<{ message: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  // Track user auth state in memory to avoid refetching /me on every navigation
  const [hasToken, setHasToken] = useState<boolean | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Check for token on mount (runs once)
  // Syncing auth state from localStorage before render avoids hydration mismatch and loading flash
  /* eslint-disable react-hooks/set-state-in-effect */
  useLayoutEffect(() => {
    const token = tokenStorage.getItem(TOKEN_KEY);
    // Seed the query with the cached profile so the header and pages can
    // render the signed-in state even if /auth/me cannot be reached.
    const cachedUser = readUserCache();
    if (token && cachedUser) {
      queryClient.setQueryData(["auth", "me"], cachedUser);
    }
    setHasToken(!!token);
    // Mark as hydrated to allow rendering without "Loading..." flash
    setHydrated(true);
  }, [queryClient]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const {
    data: user,
    isLoading: userLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["auth", "me"],
    queryFn: async () => {
      const res = await getMe();
      return res.user as User;
    },
    // Only enable the query once we know we have a token
    enabled: hasToken === true && hydrated,
    // Retry transient failures (network / 5xx) instead of treating them as a
    // dead session; a real 401 is handled by the axios refresh flow.
    retry: (failureCount, err) => isTransientError(err) && failureCount < 3,
    retryDelay: (attempt) => Math.min(1500 * 2 ** attempt, 10_000),
    // Do not pause while offline: fail fast so the UI can say so.
    networkMode: "always",
    // Cache the user data for the session - no refetch on mount or focus
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    // If cached data exists (e.g., from a previous login), use it immediately
    initialData: queryClient.getQueryData<User>(["auth", "me"]) as User | undefined,
  });

  const hasSession = hasToken === true;
  const transientFailure = isError && isTransientError(error);

  // Persist the profile so a later offline/backend-down load still knows who
  // the user is.
  useEffect(() => {
    if (user) writeUserCache(user);
  }, [user]);

  // Retry as soon as the browser reports it is back online.
  useEffect(() => {
    if (!isError) return;
    const handleOnline = () => void refetch();
    window.addEventListener("online", handleOnline);
    return () => window.removeEventListener("online", handleOnline);
  }, [isError, refetch]);

  // Show loading only during initial auth check, not on navigation
  const isLoading = hasToken === null || (hasToken === true && userLoading);

  const login = useCallback(
    async (email: string, password: string) => {
      try {
        const data = await loginRequest(email, password);
        tokenStorage.setItem(TOKEN_KEY, data.accessToken);
        tokenStorage.setItem(REFRESH_KEY, data.refreshToken);
        setHasToken(true);
        // Cache the user data in React Query for instant access on navigation
        queryClient.setQueryData(["auth", "me"], data.user);
        // Drop the guest chat so the account starts with its own history.
        clearQbotChatStorage();
        queryClient.removeQueries({ queryKey: ["qbot"] });
        return data;
      } catch (error) {
        // Re-throw PendingVerificationError so the page can redirect
        if (
          typeof error === "object" &&
          error !== null &&
          (error as PendingVerificationError).type === "PENDING_VERIFICATION"
        ) {
          throw error;
        }
        throw error;
      }
    },
    [queryClient],
  );

  /**
   * Completes the Google redirect flow with its one-time ticket.
   * The browser cannot read the httpOnly cookies the callback set,
   * so we exchange the ticket for the same token pair a password login gets.
   */
  const loginWithGoogle = useCallback(
    async (ticket: string) => {
      try {
        const data = await exchangeGoogleTicket(ticket);
        tokenStorage.setItem(TOKEN_KEY, data.accessToken);
        tokenStorage.setItem(REFRESH_KEY, data.refreshToken);
        setHasToken(true);
        // Cache the user data in React Query for instant access on navigation
        queryClient.setQueryData(["auth", "me"], data.user);
        // Drop the guest chat so the account starts with its own history.
        clearQbotChatStorage();
        queryClient.removeQueries({ queryKey: ["qbot"] });
        return data;
      } catch (error) {
        throw error;
      }
    },
    [queryClient],
  );

  const register = useCallback(async (payload: RegisterPayload) => {
    try {
      return await registerRequest(payload);
    } catch (error) {
      // Re-throw PendingVerificationError so the page can redirect
      if (
        typeof error === "object" &&
        error !== null &&
        (error as PendingVerificationError).type === "PENDING_VERIFICATION"
      ) {
        throw error;
      }
      throw error;
    }
  }, []);

  const verifyOtp = useCallback(async (email: string, otp: string) => {
    return verifyOtpRequest(email, otp);
  }, []);

  const resendOtp = useCallback(async (email: string) => {
    return resendOtpRequest(email);
  }, []);

  const forgotPassword = useCallback(async (email: string) => {
    return forgotPasswordRequest(email);
  }, []);

  const resetPassword = useCallback(async (payload: ResetPasswordPayload) => {
    return resetPasswordRequest(payload);
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } finally {
      tokenStorage.removeItem(TOKEN_KEY);
      tokenStorage.removeItem(REFRESH_KEY);
      clearUserCache();
      clearQbotChatStorage();
      setHasToken(false);
      queryClient.removeQueries({ queryKey: ["auth"] });
      queryClient.removeQueries({ queryKey: ["qbot"] });
    }
  }, [queryClient]);

  const value: AuthContextValue = {
    user,
    isLoading,
    // Keep the session usable while the backend is briefly unreachable.
    isAuthenticated: hasSession && !!user && (!isError || transientFailure),
    hasSession,
    isServiceUnavailable: hasSession && transientFailure && !isNetworkError(error),
    isOffline: hasSession && transientFailure && isNetworkError(error),
    error,
    retryAuth: () => void refetch(),
    login,
    loginWithGoogle,
    register,
    verifyOtp,
    resendOtp,
    forgotPassword,
    resetPassword,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}