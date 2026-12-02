import { Suspense } from "react";
import QuizHeader from "@/components/global/QuizHeader";
import QuizSetupPageContent from "./page-content";

export default function QuizSetupPage() {
  return (
    <>
      <QuizHeader />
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
