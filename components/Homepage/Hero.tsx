import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

import HeroQuestion from "@/components/Homepage/HeroQuestion";
import { buttonVariants } from "@/components/ui/button";

export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-rule bg-paper">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {/* <Image
          src="/assets/hero-education.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover saturate-[1.08]"
        /> */}
        <div className="absolute inset-0 bg-linear-to-r from-paper from-5% via-paper/75 via-45% to-transparent to-90%" />
        <div className="printed-grid absolute inset-0" />
        <div className="absolute -top-40 -right-40 h-104 w-104 rounded-full bg-primary-200/25 blur-3xl" />
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 pt-14 pb-20 lg:grid-cols-[1fr_1fr] lg:gap-16 lg:pt-12 lg:pb-12 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300">
        <div className="max-w-xl motion-safe:animate-in motion-safe:slide-in-from-left motion-safe:duration-200 motion-safe:delay-100">
          <h1 className="text-[2.375rem] font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-[2.875rem] lg:text-[3.375rem] motion-safe:animate-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-200 motion-safe:delay-150">
            Study. Practice.
            <br />
            Then learn from
            <br />
            <span className="text-marker-deep">every mark.</span>
          </h1>

          <p className="mt-6 max-w-[46ch] text-[1.0625rem] leading-8 text-ink-quiet motion-safe:animate-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-200 motion-safe:delay-200">
            Choose your subjects, study the topics, practice series of
            questions. Quizergo keeps the clock and returns your results markes,
            with a detailed explanation for every question.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center motion-safe:animate-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-200 motion-safe:delay-250">
            <Link
              href="/register"
              className={buttonVariants({
                className:
                  "h-11 w-full rounded-xl px-6 text-sm font-semibold sm:w-auto",
              })}
            >
              Practice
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

          <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-rule pt-4 text-[0.75rem] text-ink-quiet motion-safe:animate-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-200 motion-safe:delay-300">
            <span>Free to use</span>
            <span className="h-3 w-px bg-rule" aria-hidden="true" />
            <span>Made for WAEC, NECO and JAMB </span>
          </div>
        </div>

        <div className="mx-auto w-full max-w-lg lg:max-w-none motion-safe:animate-in motion-safe:slide-in-from-right motion-safe:duration-200 motion-safe:delay-150">
          <HeroQuestion />
        </div>
      </div>
    </section>
  );
}
