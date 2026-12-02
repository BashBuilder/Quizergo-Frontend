import { Suspense } from "react";
import QuizHeader from "@/components/global/QuizHeader";
import QuizSetupPageContent from "./page-content";

export default function QuizSetupPage() {
  return (
    <>
      <QuizHeader>
        <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-ink-quiet">
          Practice paper
        </p>
      </QuizHeader>
      <Suspense
        fallback={
          <div
            className="flex min-h-[calc(100dvh-3.5rem)] items-center justify-center bg-exam"
            role="status"
          >
            <p className="eyebrow text-white/55">Loading paper setup…</p>
          </div>
        }
      >
        <QuizSetupPageContent />
      </Suspense>
    </>
  );
}
