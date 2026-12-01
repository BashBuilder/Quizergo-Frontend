"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import FloatingQbotContent from "@/components/chat/FloatingQbotContent";

export default function FloatingQbot() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  // Don't show floating button on the Qbot page itself or while sitting a quiz
  const isOnQbotPage = pathname === "/qbot" || pathname.startsWith("/qbot/");
  const isOnQuizPage = pathname === "/quiz" || pathname.startsWith("/quiz/");
  if (isOnQbotPage || isOnQuizPage) return null;

  return (
    <>
      {/* Floating trigger button */}
      <button
        onClick={() => setIsOpen(true)}
        className={cn(
          "fixed bottom-6 right-6 z-50 flex h-16 w-16 items-center justify-center",
          "rounded-full bg-marker text-sheet shadow-lg",
          "hover:bg-marker-deep transition-all focus-visible:ring-2",
          "focus-visible:ring-marker/50 focus-visible:ring-offset-2",
          "motion-safe:animate-bounce",
        )}
        aria-label="Open Qbot chat"
      >
        <Sparkles size={24} />
      </button>

      {/* Modal overlay */}
      {isOpen && <FloatingQbotModal onClose={() => setIsOpen(false)} />}
    </>
  );
}

function FloatingQbotModal({ onClose }: { onClose: () => void }) {
  return (
    <div
      className={cn(
        "fixed inset-0 z-50 bg-black/30 backdrop-blur-sm",
        "flex items-end justify-center p-4 sm:p-6",
      )}
      onClick={onClose}
      data-testid="floating-qbot-overlay"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Qbot chat"
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "w-full max-w-lg",
          "rounded-2xl sm:rounded-[1.75rem]",
          "border border-white/60 bg-sheet/70 backdrop-blur-2xl",
          "shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_30px_80px_-30px_rgba(28,20,10,0.45)] ring-1 ring-black/4",
          "motion-safe:animate-slide-up",
          "flex flex-col overflow-hidden",
          "h-[90svh]",
        )}
        data-testid="floating-qbot-modal"
      >
        {/* Single header lives inside the chat content. */}
        <FloatingQbotContent onClose={onClose} />
      </div>
    </div>
  );
}
