import { Suspense } from "react";
import RegisterPageContent from "./page-content";

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div
          className="flex min-h-dvh items-center justify-center bg-exam"
          role="status"
        >
          <p className="eyebrow text-white/55">Opening your account…</p>
        </div>
      }
    >
      <RegisterPageContent />
    </Suspense>
  );
}