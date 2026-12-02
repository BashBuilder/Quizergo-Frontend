import { Suspense } from "react";
import QuizSetupPageContent from "./page-content";

export default function QuizSetupPage() {
  return (
    <Suspense
      fallback={
        <div
          className="flex min-h-dvh items-center justify-center bg-exam"
          role="status"
        >
          <p className="eyebrow text-white/55">Loading paper setup…</p>
        </div>
      }
    >
      <QuizSetupPageContent />
    </Suspense>
  );
}