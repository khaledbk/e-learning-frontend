import Link from "next/link";
import { Card } from "@/design-system";

const highlights = [
  {
    title: "FR/EN onboarding",
  },
  {
    title: "Learner setup before activation",
  },
  {
    title: "Session-safe parent portal",
  },
];

const journeySteps = [
  {
    step: "01",
    title: "Create the family account",
    body: "Parent details, language, and region in one guided flow.",
  },
  {
    step: "02",
    title: "Add learner profiles",
    body: "Capture each student before the account is activated.",
  },
  {
    step: "03",
    title: "Continue in the secure portal",
    body: "Return to the protected space with the session intact.",
  },
];

export default function HomePage() {
  return (
    <section
      aria-labelledby="home-title"
      className="relative mx-auto flex h-[calc(100dvh-88px)] w-full max-w-6xl overflow-hidden px-4 py-[clamp(1rem,2.25vh,1.5rem)] sm:px-6"
    >
      <div className="pointer-events-none absolute left-[-4rem] top-4 h-44 w-44 rounded-full bg-amber-200/30 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-16 h-56 w-56 rounded-full bg-teal-100/35 blur-3xl" />

      <div className="relative grid h-full w-full gap-4 min-[520px]:grid-cols-[1.02fr_0.98fr] min-[520px]:items-stretch lg:gap-5">
        <div className="flex h-full flex-col justify-between gap-4 min-[520px]:pt-1 lg:pt-3">
          <div className="space-y-4">
            <div className="inline-flex rounded-full border border-teal-200 bg-white/78 px-4 py-2 font-body text-sm font-semibold text-teal-700 shadow-sm backdrop-blur-sm">
              Parent learning platform
            </div>

            <div className="space-y-2.5">
              <p className="font-body text-[11px] font-semibold uppercase tracking-[0.24em] text-teal-700">
                Quebec family onboarding
              </p>
              <h1
                id="home-title"
                className="max-w-3xl font-heading text-[clamp(1.9rem,5.2vw,4rem)] font-semibold leading-[0.91] tracking-[-0.05em] text-slate-900"
              >
                A secure parent portal for Quebec families.
              </h1>
              <p className="max-w-2xl font-body text-[clamp(0.98rem,1.35vw,1.08rem)] leading-6 text-slate-600 sm:leading-7">
                Create the account, add each learner, and reopen the same
                dashboard without rebuilding the session.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap gap-3">
              <Link
                href="/fr/signup"
                className="rounded-full bg-teal-700 px-4 py-2.5 font-body text-sm font-semibold text-white shadow-card-lg transition hover:-translate-y-px hover:bg-teal-800 sm:px-5 sm:py-3"
              >
                Launch parent onboarding
              </Link>
              <Link
                href="/fr/login"
                className="rounded-full border border-stone-300 bg-white px-4 py-2.5 font-body text-sm font-semibold text-slate-800 transition hover:border-teal-300 hover:text-teal-700 sm:px-5 sm:py-3"
              >
                Open parent login
              </Link>
            </div>

            <div className="flex flex-wrap gap-2">
              {highlights.map((item) => (
                <div
                  key={item.title}
                  className="rounded-full border border-stone-200 bg-white/74 px-3.5 py-2 font-body text-sm font-medium text-slate-700 shadow-sm backdrop-blur-sm"
                >
                  {item.title}
                </div>
              ))}
            </div>
          </div>
        </div>

        <Card
          variant="elevated"
          padding="none"
          className="flex h-full flex-col overflow-hidden border-stone-200 bg-white/94"
        >
          <div className="border-b border-stone-200/80 px-5 py-4 sm:px-6 sm:py-5">
            <p className="font-body text-[11px] font-semibold uppercase tracking-[0.22em] text-teal-700">
              Demo flow
            </p>
            <div className="mt-2.5 space-y-2">
              <h2 className="font-heading text-[clamp(1.45rem,2.6vw,2.2rem)] font-semibold leading-[0.98] tracking-[-0.04em] text-slate-900">
                What parents see first
              </h2>
              <p className="font-body text-sm leading-6 text-slate-600">
                Account creation, learner setup, and secure return presented as
                one product experience.
              </p>
            </div>
          </div>

          <ol className="grid flex-1 gap-2 px-4 pb-4 pt-3 sm:px-5 sm:pb-5">
            {journeySteps.map((item) => (
              <li
                key={item.step}
                className="grid gap-2.5 rounded-[20px] border border-stone-200 bg-stone-50/90 px-3.5 py-3.5 sm:grid-cols-[auto_1fr] sm:items-start"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-teal-700 font-body text-xs font-semibold text-white shadow-sm sm:h-10 sm:w-10 sm:text-sm">
                  {item.step}
                </span>
                <div className="space-y-1">
                  <h3 className="font-heading text-base font-semibold tracking-tight text-slate-900 sm:text-[1.05rem]">
                    {item.title}
                  </h3>
                  <p className="font-body text-sm leading-5 text-slate-600 sm:leading-6">
                    {item.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </section>
  );
}
