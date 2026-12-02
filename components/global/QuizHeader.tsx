import type { ReactNode } from "react";
import Logo from "./Logo";
import { cn } from "@/lib/utils";

/**
 * The one header for the (quiz) route group: logo on the left, the current
 * paper's controls on the right. No site nav and no account controls, so a
 * guest can sit a paper without being pushed to sign in.
 */
export default function QuizHeader({
  children,
  below,
  className,
}: {
  children?: ReactNode;
  below?: ReactNode;
  className?: string;
}) {
  return (
    <header
      role="banner"
      className={cn(
        "sticky top-0 z-40 border-b border-rule bg-paper/95 backdrop-blur-xl",
        className,
      )}
    >
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4 sm:gap-4 sm:px-6">
        <Logo className="max-sm:[&>span]:hidden" />
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          {children}
        </div>
      </div>
      {below}
    </header>
  );
}
