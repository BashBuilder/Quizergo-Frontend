"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Check,
  ChevronLeft,
  Clock,
  Inbox,
  Loader2,
  Play,
  RotateCw,
  Search,
} from "lucide-react";
import { cn } from "@/lib/utils";
import PageWrapper from "@/components/global/PageWrapper";
import { useAuth } from "@/hooks/auth";
import { useCreateQuizSession } from "@/services/quiz.service";
import {
  useGetStudySubjects,
  useGetSubjectTopics,
  useGetSubjectYears,
  type StudySubject,
} from "@/services/study.service";

type Mode = "topic" | "year";

const COUNT_OPTIONS = [5, 10, 15, 20, 30, 40, 50];

const TIMERS = [
  { label: "Untimed", value: 0 },
  { label: "15 min", value: 15 },
  { label: "30 min", value: 30 },
  { label: "45 min", value: 45 },
];

function initials(name: string) {
  return name.slice(0, 2).toUpperCase();
}

function RailSkeleton() {
  return (
    <div className="space-y-1.5 p-1.5" aria-hidden="true">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 rounded-2xl px-3 py-2.5">
          <span className="h-8 w-8 rounded-lg bg-well motion-safe:animate-pulse" />
          <span className="h-3 flex-1 rounded bg-well motion-safe:animate-pulse" />
        </div>
      ))}
    </div>
  );
}

function ListSkeleton() {
  return (
    <div className="p-4 sm:p-5" aria-hidden="true">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 py-3">
          <span className="h-3 flex-1 rounded bg-well motion-safe:animate-pulse" />
          <span className="h-3 w-8 rounded bg-well motion-safe:animate-pulse" />
          <span className="h-5 w-5 rounded-full border border-rule" />
        </div>
      ))}
    </div>
  );
}

function QueryError({
  message,
  onRetry,
  retrying,
}: {
  message: string;
  onRetry: () => void;
  retrying: boolean;
}) {
  return (
    <div className="px-4 py-10 text-center sm:px-5">
      <p className="text-[0.8125rem] font-semibold text-ink">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-rule bg-sheet px-3 py-1.5 text-[0.75rem] font-semibold text-ink-soft transition-colors hover:bg-well disabled:opacity-50"
      >
        <RotateCw
          size={11}
          className={retrying ? "animate-spin" : undefined}
          aria-hidden="true"
        />
        Try again
      </button>
    </div>
  );
}

export default function StudyPage() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const { mutate: createSession, isPending } = useCreateQuizSession();

  const {
    data: subjects,
    isLoading: subjectsLoading,
    isError: subjectsError,
    refetch: refetchSubjects,
    isFetching: subjectsFetching,
  } = useGetStudySubjects();

  const [search, setSearch] = useState("");
  const [subjectKey, setSubjectKey] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("topic");
  const [focus, setFocus] = useState<string | null>(null);
  const [count, setCount] = useState(10);
  const [timer, setTimer] = useState(0);

  const topicsQuery = useGetSubjectTopics(subjectKey);
  const yearsQuery = useGetSubjectYears(subjectKey);

  const selectedSubject =
    subjects?.find((s) => s.apiKey === subjectKey) ?? null;

  const filteredSubjects = useMemo(() => {
    if (!subjects) return [];
    const q = search.trim().toLowerCase();
    if (!q) return subjects;
    return subjects.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.apiKey.toLowerCase().includes(q),
    );
  }, [subjects, search]);

  const focusItems = mode === "topic" ? topicsQuery.data : yearsQuery.data;
  const available = useMemo(() => {
    if (focus === null || !focusItems) return 0;
    for (const item of focusItems) {
      if ("topic" in item && item.topic === focus) return item.count;
      if ("year" in item && item.year === focus) return item.count;
    }
    return 0;
  }, [focus, focusItems]);

  // The chosen count is clamped to the focus, so no effect has to rewrite it.
  const effectiveCount = available
    ? Math.min(Math.max(count, 1), available)
    : count;

  const countChoices = useMemo(() => {
    if (!available) return [];
    const within = COUNT_OPTIONS.filter((n) => n <= available);
    if (within.includes(effectiveCount)) return within;
    // A focus holding a count that is not a preset still offers the clamped one.
    return [...within, effectiveCount].sort((a, b) => a - b);
  }, [available, effectiveCount]);

  const selectSubject = (key: string) => {
    setSubjectKey(key);
    setSearch("");
    setFocus(null);
  };

  const selectMode = (next: Mode) => {
    setMode(next);
    setFocus(null);
  };

  const start = () => {
    if (!subjectKey || focus === null) return;
    if (!isAuthenticated) {
      router.replace(`/login?next=${encodeURIComponent("/study")}`);
      return;
    }
    createSession(
      {
        subjects: [subjectKey],
        questionCount: effectiveCount,
        duration: timer,
        ...(mode === "topic" ? { topic: focus } : { year: focus }),
      },
      {
        onSuccess: (session) => {
          try {
            sessionStorage.removeItem("quizDeadline");
            sessionStorage.removeItem("quizAnswers");
            sessionStorage.removeItem("quizFlags");
            sessionStorage.removeItem("quizResult");
            sessionStorage.setItem("quizSession", JSON.stringify(session));
            sessionStorage.setItem("quizDuration", String(timer));
          } catch {
            // Storage can be unavailable; the quiz page still opens.
          }
          router.push("/quiz");
        },
      },
    );
  };

  const listLoading =
    mode === "topic" ? topicsQuery.isLoading : yearsQuery.isLoading;
  const listError = mode === "topic" ? topicsQuery.isError : yearsQuery.isError;
  const listFetching =
    mode === "topic" ? topicsQuery.isFetching : yearsQuery.isFetching;
  const retryList =
    mode === "topic" ? topicsQuery.refetch : yearsQuery.refetch;

  return (
    <PageWrapper className="pb-28 lg:pb-20">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 border-b border-rule pb-6">
        <div>
          <h1 className="text-[1.75rem] font-semibold leading-[1.1] tracking-[-0.03em] text-ink sm:text-[2rem]">
            Study by topic or by year.
          </h1>
          <p className="mt-2 max-w-lg text-[0.875rem] leading-6 text-ink-quiet">
            Open a subject, choose the part of the paper you want, then decide
            how many questions to sit.
          </p>
        </div>
        <p className="hidden pb-1 text-[0.75rem] tabular-nums text-ink-quiet sm:block">
          Every sitting is marked on the server.
        </p>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[19rem_minmax(0,1fr)] xl:grid-cols-[19rem_minmax(0,1fr)_20rem]">
        {/* Subject index */}
        <aside
          className={cn(
            "lg:sticky lg:top-20 lg:self-start",
            subjectKey && "hidden lg:block",
          )}
        >
          <div className="overflow-hidden rounded-3xl border border-rule bg-sheet">
            <div className="border-b border-rule px-4 py-3.5">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-[0.9375rem] font-semibold text-ink">
                  Subjects
                </h2>
                <span className="text-[0.6875rem] tabular-nums text-ink-quiet">
                  {subjects?.length ?? 0}
                </span>
              </div>
              <div className="relative mt-3">
                <Search
                  size={13}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-quiet"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Find a subject"
                  aria-label="Find a subject"
                  className="h-9 w-full rounded-xl border border-rule bg-paper pl-8 pr-3 text-[0.8125rem] text-ink outline-none transition-colors placeholder:text-ink-quiet focus:border-marker-line focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
            </div>

            {subjectsLoading ? (
              <RailSkeleton />
            ) : subjectsError ? (
              <QueryError
                message="The subject index didn’t load."
                onRetry={() => void refetchSubjects()}
                retrying={subjectsFetching}
              />
            ) : filteredSubjects.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <p className="text-[0.8125rem] font-semibold text-ink">
                  No subject matches that.
                </p>
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="mt-2 text-[0.75rem] font-semibold text-marker-ink underline decoration-marker-line underline-offset-2 hover:decoration-marker"
                >
                  Clear the search
                </button>
              </div>
            ) : (
              <ul
                role="list"
                className="max-h-[60vh] overflow-y-auto p-1.5"
                aria-label="Subjects"
              >
                {filteredSubjects.map((subject: StudySubject) => {
                  const selected = subject.apiKey === subjectKey;
                  return (
                    <li key={subject.apiKey}>
                      <button
                        type="button"
                        onClick={() => selectSubject(subject.apiKey)}
                        aria-pressed={selected}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500",
                          selected
                            ? "bg-marker-wash ring-1 ring-marker-line"
                            : "hover:bg-well/70",
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[0.6875rem] font-semibold",
                            selected
                              ? "bg-marker text-white"
                              : "border border-rule bg-well text-ink-quiet",
                          )}
                          aria-hidden="true"
                        >
                          {initials(subject.name)}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[0.8125rem] font-semibold text-ink">
                            {subject.name}
                          </span>
                          <span className="mt-0.5 block text-[0.6875rem] tabular-nums text-ink-quiet">
                            {subject.questions} questions
                          </span>
                        </span>
                        {selected && (
                          <Check
                            size={13}
                            className="shrink-0 text-marker-ink"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>

        {/* Focus workspace */}
        <section
          className={cn("min-w-0", !subjectKey && "hidden lg:block")}
          aria-label="Study focus"
        >
          {!selectedSubject ? (
            <div className="flex min-h-[24rem] flex-col items-center justify-center rounded-3xl border border-rule bg-sheet px-6 py-16 text-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-rule bg-well text-ink-quiet">
                <BookOpen size={18} aria-hidden="true" />
              </span>
              <p className="mt-4 text-[0.9375rem] font-semibold text-ink">
                Start with a subject.
              </p>
              <p className="mt-1.5 max-w-xs text-[0.8125rem] leading-6 text-ink-quiet">
                Pick one from the index. Its topics and past paper years open
                here.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-3xl border border-rule bg-sheet">
              <div className="border-b border-rule px-5 py-5 sm:px-6">
                <button
                  type="button"
                  onClick={() => {
                    setSubjectKey(null);
                    setFocus(null);
                  }}
                  className="mb-4 flex items-center gap-1.5 text-[0.75rem] font-semibold text-ink-quiet transition-colors hover:text-ink lg:hidden"
                >
                  <ChevronLeft size={13} aria-hidden="true" />
                  All subjects
                </button>

                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div className="min-w-0">
                    <h2 className="truncate text-[1.375rem] font-semibold leading-tight tracking-[-0.02em] text-ink">
                      {selectedSubject.name}
                    </h2>
                    <p className="mt-1 text-[0.75rem] tabular-nums text-ink-quiet">
                      {selectedSubject.questions} questions in the bank
                    </p>
                  </div>

                  <div
                    role="group"
                    aria-label="Study by"
                    className="flex rounded-xl border border-rule bg-well p-1"
                  >
                    {(
                      [
                        { id: "topic", label: "By topic" },
                        { id: "year", label: "By year" },
                      ] as const
                    ).map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => selectMode(option.id)}
                        aria-pressed={mode === option.id}
                        className={cn(
                          "h-8 rounded-lg px-3 text-[0.75rem] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500",
                          mode === option.id
                            ? "bg-sheet text-ink ring-1 ring-rule"
                            : "text-ink-quiet hover:text-ink",
                        )}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {listLoading ? (
                <ListSkeleton />
              ) : listError ? (
                <QueryError
                  message={
                    mode === "topic"
                      ? "The topics didn’t load."
                      : "The years didn’t load."
                  }
                  onRetry={() => void retryList()}
                  retrying={listFetching}
                />
              ) : !focusItems || focusItems.length === 0 ? (
                <div className="px-5 py-14 text-center">
                  <Inbox
                    size={20}
                    className="mx-auto text-ink-quiet"
                    aria-hidden="true"
                  />
                  <p className="mt-3 text-[0.8125rem] font-semibold text-ink">
                    {mode === "topic"
                      ? "No topics are tagged for this subject yet."
                      : "No past paper years are tagged for this subject yet."}
                  </p>
                  {mode === "year" && (
                    <button
                      type="button"
                      onClick={() => selectMode("topic")}
                      className="mt-2 text-[0.75rem] font-semibold text-marker-ink underline decoration-marker-line underline-offset-2 hover:decoration-marker"
                    >
                      Study by topic instead
                    </button>
                  )}
                </div>
              ) : mode === "topic" ? (
                <ul
                  role="list"
                  aria-label="Topics"
                  className="divide-y divide-rule motion-safe:animate-fade-in"
                >
                  {topicsQuery.data?.map((item) => {
                    const selected = focus === item.topic;
                    return (
                      <li key={item.topic}>
                        <button
                          type="button"
                          onClick={() => setFocus(item.topic)}
                          aria-pressed={selected}
                          className={cn(
                            "flex w-full items-center gap-3 px-5 py-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-500 sm:px-6",
                            selected
                              ? "bg-marker-wash"
                              : "hover:bg-well/60",
                          )}
                        >
                          <span className="min-w-0 flex-1 truncate text-[0.8125rem] font-medium text-ink">
                            {item.topic}
                          </span>
                          <span className="shrink-0 text-[0.6875rem] tabular-nums text-ink-quiet">
                            {item.count}
                          </span>
                          <span
                            className={cn(
                              "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
                              selected
                                ? "border-marker bg-marker text-white"
                                : "border-rule",
                            )}
                            aria-hidden="true"
                          >
                            {selected && <Check size={11} />}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div
                  className="grid grid-cols-3 gap-2 p-4 motion-safe:animate-fade-in sm:grid-cols-4 sm:p-5"
                  role="group"
                  aria-label="Past paper years"
                >
                  {yearsQuery.data?.map((item) => {
                    const selected = focus === item.year;
                    return (
                      <button
                        key={item.year}
                        type="button"
                        onClick={() => setFocus(item.year)}
                        aria-pressed={selected}
                        className={cn(
                          "rounded-2xl border px-3 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500",
                          selected
                            ? "border-marker-line bg-marker-wash"
                            : "border-rule bg-answer hover:border-ink/20",
                        )}
                      >
                        <span className="block text-[1.0625rem] font-semibold leading-none tabular-nums tracking-[-0.02em] text-ink">
                          {item.year}
                        </span>
                        <span className="mt-1.5 block text-[0.6875rem] tabular-nums text-ink-quiet">
                          {item.count} questions
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Sitting */}
        <aside
          className={cn(
            "lg:col-span-2 xl:col-span-1",
            !subjectKey && "hidden xl:block",
          )}
        >
          <div className="overflow-hidden rounded-3xl border border-rule bg-sheet xl:sticky xl:top-20">
            <div className="bg-exam px-5 py-4">
              <p className="text-[0.8125rem] font-semibold text-white">
                Your sitting
              </p>
              <p className="mt-0.5 truncate text-[0.6875rem] text-white/60">
                {focus !== null
                  ? `${selectedSubject?.name} · ${focus}`
                  : selectedSubject
                    ? "Choose a focus to continue."
                    : "Pick a subject to begin."}
              </p>
            </div>

            <div className="p-5">
              {focus !== null ? (
                <>
                  <fieldset>
                    <legend className="eyebrow eyebrow-quiet">
                      Questions
                    </legend>
                    <div
                      role="radiogroup"
                      aria-label="Number of questions"
                      className="mt-2 grid grid-cols-4 gap-1.5"
                    >
                      {countChoices.map((n) => {
                        const active = effectiveCount === n;
                        return (
                          <button
                            key={n}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => setCount(n)}
                            className={cn(
                              "h-9 rounded-lg border text-[0.75rem] font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500",
                              active
                                ? "border-marker-line bg-marker-wash text-marker-shade"
                                : "border-rule bg-sheet text-ink-quiet hover:border-ink/20 hover:text-ink",
                            )}
                          >
                            {n}
                          </button>
                        );
                      })}
                    </div>
                    {available > 0 && available < 5 && (
                      <p className="mt-2 text-[0.6875rem] text-ink-quiet">
                        Only {available} question{available === 1 ? "" : "s"}{" "}
                        under this focus.
                      </p>
                    )}
                  </fieldset>

                  <fieldset className="mt-5">
                    <legend className="eyebrow eyebrow-quiet">Timer</legend>
                    <div
                      role="radiogroup"
                      aria-label="Timer"
                      className="mt-2 grid grid-cols-2 gap-1.5"
                    >
                      {TIMERS.map((option) => {
                        const active = timer === option.value;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => setTimer(option.value)}
                            className={cn(
                              "flex h-9 items-center justify-center gap-1.5 rounded-lg border text-[0.75rem] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500",
                              active
                                ? "border-marker-line bg-marker-wash text-marker-shade"
                                : "border-rule bg-sheet text-ink-quiet hover:border-ink/20 hover:text-ink",
                            )}
                          >
                            {option.value > 0 && (
                              <Clock size={11} aria-hidden="true" />
                            )}
                            {option.label}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  <div className="mt-5 border-t border-rule pt-4">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-[0.75rem] text-ink-quiet">
                        This paper
                      </span>
                      <span className="text-[0.8125rem] font-semibold tabular-nums text-ink">
                        {effectiveCount} questions
                      </span>
                    </div>
                    <p className="mt-1 text-[0.6875rem] leading-5 text-ink-quiet">
                      {timer
                        ? `${timer} minute countdown.`
                        : "No countdown. Work at your pace."}{" "}
                      Marked on the server.
                    </p>

                    <button
                      type="button"
                      onClick={start}
                      disabled={isPending}
                      aria-busy={isPending}
                      className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-exam text-[0.8125rem] font-semibold text-white transition-colors hover:bg-exam-edge active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isPending ? (
                        <Loader2
                          size={14}
                          className="animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <Play size={13} aria-hidden="true" />
                      )}
                      {isPending ? "Opening paper…" : "Start sitting"}
                    </button>
                  </div>
                </>
              ) : (
                <div className="py-6 text-center">
                  <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl border border-rule bg-well text-ink-quiet">
                    <Clock size={16} aria-hidden="true" />
                  </span>
                  <p className="mt-3 text-[0.8125rem] font-medium leading-5 text-ink-soft">
                    {selectedSubject
                      ? "Pick a topic or a year on the left."
                      : "Your question count and timer appear here."}
                  </p>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>

      <p className="sr-only" aria-live="polite">
        {focus !== null ? `${focus} selected. ${effectiveCount} questions ready.` : ""}
      </p>

      {focus !== null && selectedSubject && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-rule bg-paper/95 px-4 py-3 backdrop-blur-xl lg:hidden">
          <div className="mx-auto flex max-w-7xl items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[0.75rem] font-semibold text-ink">
                {focus}
              </p>
              <p className="text-[0.6875rem] tabular-nums text-ink-quiet">
                {effectiveCount} questions ·{" "}
                {timer ? `${timer} min` : "untimed"}
              </p>
            </div>
            <button
              id="start-sitting"
              type="button"
              onClick={start}
              disabled={isPending}
              aria-busy={isPending}
              className="flex h-10 shrink-0 items-center gap-2 rounded-xl bg-exam px-4 text-[0.8125rem] font-semibold text-white transition-colors hover:bg-exam-edge active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending ? (
                <Loader2 size={14} className="animate-spin" aria-hidden="true" />
              ) : (
                <Play size={13} aria-hidden="true" />
              )}
              Start
            </button>
          </div>
        </div>
      )}
    </PageWrapper>
  );
}
