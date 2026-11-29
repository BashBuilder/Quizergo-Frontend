const questionRows = [
  {
    subject: "Physics",
    text: "A body starts from rest and reaches 20 m/s in 5 s…",
  },
  {
    subject: "Chemistry",
    text: "Which of the following species is an electrophile?",
  },
  {
    subject: "Mathematics",
    text: "Solve for x: 2x² − 5x − 3 = 0",
  },
];

const scoreTrend = [40, 52, 48, 64, 72, 84];
const months = ["Mar", "Apr", "May", "Jun", "Jul", "Aug"];

export default function Features() {
  return (
    <section className="border-b border-rule bg-sheet">
      <div className="mx-auto max-w-7xl px-6 py-20 lg:py-24">
        <div className="grid gap-6 md:grid-cols-[1.1fr_0.9fr] md:items-end">
          <div>
            <h2 className="mt-4 max-w-xl text-[2rem] font-semibold leading-[1.1] tracking-tight text-ink sm:text-[2.5rem] lg:text-[2.75rem]">
              Built around how a real past questions
            </h2>
          </div>
          <p className="max-w-sm text-[0.9375rem] leading-7 text-ink-quiet md:justify-self-end md:pb-1">
            Real collections of past questions from WAEC, JAMB, NECO and more
          </p>
        </div>

        <div className="mt-12 overflow-hidden rounded-3xl border border-rule bg-sheet">
          <div className="grid lg:grid-cols-2">
            {/* Lead: the question bank */}
            <article className="border-b border-rule p-7 sm:p-9 lg:border-b-0 lg:border-r lg:p-10">
              <h3 className="text-[1.375rem] font-semibold leading-snug tracking-[-0.02em] text-ink">
                Questions written the way the exam asks them.
              </h3>
              <p className="mt-2.5 max-w-lg text-[0.9375rem] leading-7 text-ink-quiet">
                Organised by subject, so you always know what you are practising
                — and never padded with trivia to make the count look bigger.
              </p>

              <div className="mt-7 border-t border-rule">
                {questionRows.map((row) => (
                  <div
                    key={row.subject}
                    className="flex items-baseline gap-4 border-b border-rule py-3.5 last:border-b-0"
                  >
                    <span className="w-20 shrink-0 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-marker-ink">
                      {row.subject}
                    </span>
                    <span className="min-w-0 text-[0.8125rem] leading-6 text-ink-soft">
                      {row.text}
                    </span>
                  </div>
                ))}
              </div>
            </article>

            <article className="p-7 sm:p-9">
              <h3 className="text-[1.0625rem] font-semibold tracking-[-0.01em] text-ink">
                Your record, kept.
              </h3>
              <p className="mt-2 max-w-sm text-[0.875rem] leading-6 text-ink-quiet">
                Every completed paper is saved to your mark book, so next week
                has something to beat.
              </p>

              <div className="mt-7">
                <div className="flex h-20 items-end gap-2.5 border-b border-rule">
                  {scoreTrend.map((height, index) => (
                    <div
                      key={months[index]}
                      className={
                        index === scoreTrend.length - 1
                          ? "w-full bg-marker"
                          : "w-full bg-primary-200/70"
                      }
                      style={{ height: `${height}%` }}
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <div className="mt-2 flex justify-between">
                  {months.map((month) => (
                    <span
                      key={month}
                      className="text-[0.6875rem] font-medium uppercase tracking-widest text-ink-quiet"
                    >
                      {month}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
