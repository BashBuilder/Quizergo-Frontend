import Link from "next/link";
import { ArrowRight } from "lucide-react";

import HeroQuestion from "@/components/Homepage/HeroQuestion";
import { buttonVariants } from "@/components/ui/button";

export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-rule bg-paper">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="printed-grid absolute inset-0" />
        <div className="absolute -top-40 -right-40 h-104 w-104 rounded-full bg-primary-200/40 blur-3xl" />
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 pt-14 pb-20 lg:grid-cols-[1fr_1fr] lg:gap-16 lg:pt-20 lg:pb-24">
        <div className="max-w-xl">
          <h1 className="text-[2.375rem] font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-[2.875rem] lg:text-[3.375rem]">
            Sit a timed paper.
            <br />
            Then learn from
            <br />
            <span className="text-marker-deep">every mark.</span>
          </h1>

          <p className="mt-6 max-w-[46ch] text-[1.0625rem] leading-8 text-ink-quiet">
            Choose your subjects, the number of questions and how long you
            have. Quizergo keeps the clock and returns your paper marked, with a
            plain-language explanation for every question.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/register"
              className={buttonVariants({
                className:
                  "h-11 w-full rounded-xl px-6 text-sm font-semibold sm:w-auto",
              })}
            >
              Start a paper
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>

            <Link
              href="/subjects"
              className={buttonVariants({
                variant: "outline",
                className:
                  "h-11 w-full rounded-xl border-rule bg-sheet px-6 text-sm font-semibold text-ink-soft hover:bg-well sm:w-auto",
              })}
            >
              Browse subjects
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-rule pt-4 text-[0.75rem] text-ink-quiet">
            <span>Free to use</span>
            <span className="h-3 w-px bg-rule" aria-hidden="true" />
            <span>Made for JAMB and WAEC</span>
          </div>
        </div>

        <div className="mx-auto w-full max-w-lg lg:max-w-none">
          <HeroQuestion />
        </div>
      </div>
    </section>
  );
}
