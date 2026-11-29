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
  const blocked = hasSession && (isOffline || isServiceUnavailable || !browserOnline);
  const offline = !browserOnline || isOffline;

  // Only redirect when auth state is resolved and the session is really gone
  useEffect(() => {
    if (!isLoading && !isAuthenticated && !blocked) {
      router.replace(`/login?next=${encodeURIComponent(pathName)}`);
    }
  }, [isLoading, isAuthenticated, blocked, router, pathName]);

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

  if (!isAuthenticated) {
    if (!blocked) return null;

    return (
      <div
        className="flex min-h-screen items-center justify-center bg-paper px-6"
        role="alert"
        aria-live="polite"
      >
        <div className="w-full max-w-sm">
          <p className="eyebrow eyebrow-quiet">Quizergo</p>
          <h1 className="mt-3 text-lg font-semibold text-ink">
            {offline ? "You're offline" : "Service temporarily unavailable"}
          </h1>
          <p className="mt-2 text-sm text-ink-soft">
            {offline
              ? "We can't reach Quizergo right now. You are still signed in — we'll reconnect automatically."
              : "Quizergo is having a temporary problem. You are still signed in — please try again in a moment."}
          </p>
          <button
            type="button"
            onClick={retryAuth}
            className="mt-5 rounded-md border border-rule bg-sheet px-3.5 py-2 text-[0.8125rem] font-semibold text-ink-soft transition-colors hover:bg-well focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
          >
            Retry now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      {offline && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-center gap-2 border-b border-rule bg-well px-4 py-2 text-[0.8125rem] font-medium text-ink-soft"
        >
          <span
            className="h-1.5 w-1.5 animate-pulse rounded-full bg-marker"
            aria-hidden="true"
          />
          Offline — reconnecting…
        </div>
      )}
      {children}
    </div>
  );
};

export default RequireAuth;
