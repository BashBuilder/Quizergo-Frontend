"use client";

import { useAuth } from "@/hooks/auth";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

function useBrowserOnline() {
  const [online, setOnline] = useState(true);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  return online;
}

const RequireAuth = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  const {
    isLoading,
    isAuthenticated,
    hasSession,
    isOffline,
    isServiceUnavailable,
    retryAuth,
  } = useAuth();
  const browserOnline = useBrowserOnline();
  const router = useRouter();
  const pathName = usePathname();

  // A token exists but the session could not be verified because the backend
  // is down or unreachable. That is not a logout: keep the user here.
  const unverified = hasSession && !isAuthenticated;
  const offline = !browserOnline || isOffline;
  const degraded = offline || isServiceUnavailable;

  // Only redirect when auth state is resolved and the session is really gone
  useEffect(() => {
    if (!isLoading && !isAuthenticated && !unverified) {
      router.replace(`/login?next=${encodeURIComponent(pathName)}`);
    }
  }, [isLoading, isAuthenticated, unverified, router, pathName]);

  // Show loading only during initial auth check, not on navigation
  if (isLoading) {
    return (
      <div
        className="flex min-h-screen items-center justify-center bg-paper"
        role="status"
        aria-live="polite"
      >
        <div className="w-full max-w-xs px-6">
          <p className="eyebrow eyebrow-quiet">Quizergo</p>
          <p className="mt-3 text-sm text-ink-soft">
            Checking your session…
          </p>
          <div className="mt-5 h-px w-full bg-rule">
            <div className="h-px w-1/3 bg-marker" />
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated && !unverified) return null;

  return (
    <div className={className}>
      {degraded && (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b border-rule bg-well px-4 py-2 text-[0.8125rem] font-medium text-ink-soft"
        >
          <span className="flex items-center gap-2">
            <span
              className="h-1.5 w-1.5 animate-pulse rounded-full bg-marker"
              aria-hidden="true"
            />
            {offline
              ? "You're offline — reconnecting…"
              : "Service temporarily unavailable — retrying…"}
          </span>
          <button
            type="button"
            onClick={retryAuth}
            className="rounded px-1.5 py-0.5 text-[0.8125rem] font-semibold text-marker-ink underline underline-offset-2 hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
          >
            Retry
          </button>
        </div>
      )}
      {children}
    </div>
  );
};

export default RequireAuth;
