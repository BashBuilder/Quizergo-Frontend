"use client";

import { useState, useSyncExternalStore } from "react";
import { Check, RotateCw, X } from "lucide-react";

import LessonContent from "@/components/global/LessonContent";
import { demoQuestions } from "@/data/demo-questions";
import { cn } from "@/lib/utils";

type Choice = keyof typeof demoQuestions[number]["options"];

function pickAnother(current: number) {
  if (demoQuestions.length < 2) return 0;
  let next = current;
  while (next === current) {
    next = Math.floor(Math.random() * demoQuestions.length);
  }
  return next;
}

// One random opening question per page load. The server snapshot keeps the
// first render stable, then the browser swaps in this pick after hydration.
const firstIndex = Math.floor(Math.random() * demoQuestions.length);
const noopSubscribe = () => () => {};

export default function HeroQuestion() {
  const startIndex = useSyncExternalStore(
    noopSubscribe,
    () => firstIndex,
    () => 0,
  );
  const [pickedIndex, setPickedIndex] = useState<number | null>(null);
  const [choice, setChoice] = useState<Choice | null>(null);

  const index = pickedIndex ?? startIndex;
  const question = demoQuestions[index];
  const answered = choice !== null;
  const isRight = choice === question.answer;

  const nextQuestion = () => {
    setChoice(null);
    setPickedIndex(pickAnother(index));
  };

  return (
    <div className="relative w-full">
      <div className="relative overflow-hidden rounded-3xl border border-rule bg-sheet shadow-[0_2px_4px_rgba(15,23,42,0.04),0_24px_60px_-24px_rgba(15,23,42,0.28)]">
        <div className="flex items-center justify-between gap-4 border-b border-rule px-5 py-3.5">
          <p className="flex min-w-0 items-baseline gap-2">
            <span className="shrink-0 text-[0.8125rem] font-semibold text-ink">
              {question.subject}
            </span>
            <span className="truncate text-[0.75rem] text-ink-quiet">
              {question.topic}
            </span>
          </p>
          <span className="shrink-0 rounded-full border border-rule bg-well px-2 py-0.5 text-[0.6875rem] font-medium text-ink-quiet">
            Sample
          </span>
        </div>

        <div className="px-5 pt-5 pb-5">
          <div className="text-[1rem] font-medium leading-7 text-ink">
            <LessonContent content={question.question} />
          </div>

          <div
            className="mt-4 space-y-2"
            role="radiogroup"
            aria-label="Answer options"
          >
            {(Object.keys(question.options) as Choice[]).map((letter) => {
              const isCorrectOption = letter === question.answer;
              const isPicked = letter === choice;

              return (
                <button
                  key={letter}
                  type="button"
                  role="radio"
                  aria-checked={isPicked}
                  aria-disabled={answered}
                  onClick={() => {
                    if (!answered) setChoice(letter);
                  }}
                  className={cn(
                    "group flex w-full items-start gap-3 rounded-2xl border-2 px-3.5 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 focus-visible:ring-offset-sheet",
                    !answered &&
                      "border-rule bg-answer hover:border-marker-line hover:bg-sheet",
                    answered && isCorrectOption && "border-emerald-500 bg-emerald-50",
                    answered &&
                      isPicked &&
                      !isCorrectOption &&
                      "border-rose-500 bg-rose-50",
                    answered &&
                      !isCorrectOption &&
                      !isPicked &&
                      "border-rule bg-sheet",
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-[0.6875rem] font-semibold uppercase",
                      answered && isCorrectOption && "border-emerald-500 bg-emerald-600 text-white",
                      answered &&
                        isPicked &&
                        !isCorrectOption &&
                        "border-rose-500 bg-rose-600 text-white",
                      (!answered || (!isCorrectOption && !isPicked)) &&
                        "border-rule bg-sheet text-ink-quiet",
                      !answered &&
                        "group-hover:border-marker-line group-hover:text-marker-ink",
                    )}
                  >
                    {letter}
                  </span>

                  <span
                    className={cn(
                      "min-w-0 flex-1 pt-0.5 text-[0.875rem] leading-6 [&_.lesson]:text-inherit",
                      answered && isCorrectOption && "font-medium text-emerald-900",
                      answered && isPicked && !isCorrectOption && "text-rose-900",
                      (!answered || (!isCorrectOption && !isPicked)) &&
                        "text-ink-soft",
                    )}
                  >
                    <LessonContent content={question.options[letter]} compact />
                  </span>

                  {answered && isCorrectOption && (
                    <Check
                      size={15}
                      className="mt-1.5 shrink-0 text-emerald-700"
                      aria-hidden="true"
                    />
                  )}
                  {answered && isPicked && !isCorrectOption && (
                    <X
                      size={15}
                      className="mt-1.5 shrink-0 text-rose-600"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div
          className="border-t border-rule px-5 py-3.5"
          aria-live="polite"
        >
          {answered ? (
            <div className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-1 motion-safe:duration-200">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <p
                  className={cn(
                    "text-[0.875rem] font-semibold",
                    isRight ? "text-emerald-700" : "text-rose-600",
                  )}
                >
                  {isRight
                    ? "Correct."
                    : `Not quite. The answer is ${question.answer.toUpperCase()}.`}
                </p>
                <button
                  type="button"
                  onClick={nextQuestion}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-rule bg-sheet px-3.5 text-[0.75rem] font-semibold text-ink-soft transition-colors hover:bg-well focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 focus-visible:ring-offset-sheet active:translate-y-px"
                >
                  Another question
                  <RotateCw size={13} aria-hidden="true" />
                </button>
              </div>

              <div className="mt-2.5 rounded-xl bg-well px-3.5 py-2.5">
                <p className="eyebrow eyebrow-quiet">Explanation</p>
                <div className="mt-1 text-[0.875rem] leading-6 text-ink-soft">
                  <LessonContent content={question.solution} compact />
                </div>
              </div>
            </div>
          ) : (
            <p className="text-[0.75rem] leading-5 text-ink-quiet">
              Pick an answer. It gets marked right here.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
