import Link from "next/link";
import { Card } from "@/design-system";

export default function HomePage() {
  return (
    <section className="relative mx-auto w-full max-w-6xl overflow-hidden px-4 pb-16 pt-12 sm:px-6 lg:min-h-[calc(100vh-88px)] lg:pb-20 lg:pt-14">
      <div className="pointer-events-none absolute left-[-5rem] top-6 h-52 w-52 rounded-full bg-amber-200/30 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-20 h-72 w-72 rounded-full bg-teal-100/35 blur-3xl" />

      <div className="relative grid items-start gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
        <div className="space-y-8 pt-4 lg:pt-10">
          <div className="inline-flex rounded-full border border-teal-200 bg-white/75 px-4 py-2 font-body text-sm font-semibold text-teal-700 shadow-sm backdrop-blur-sm">
            Sprint 3 · Parent onboarding
          </div>

          <div className="space-y-4">
            <p className="font-body text-[11px] font-semibold uppercase tracking-[0.24em] text-teal-700">
              Parent Accounts
            </p>
            <h1 className="max-w-3xl font-heading text-[clamp(3rem,5vw,4.9rem)] font-semibold leading-[0.92] tracking-[-0.045em] text-slate-900">
              Signup, login, and the first authenticated shell are live.
            </h1>
            <p className="max-w-2xl font-body text-[1.15rem] leading-8 text-slate-600">
              Create a parent account, add at least one student, and continue
              into the protected learning space without losing your session on
              refresh.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/fr/signup"
              className="rounded-full bg-teal-700 px-6 py-3 font-body text-sm font-semibold text-white shadow-card-lg transition hover:-translate-y-px hover:bg-teal-800"
            >
              Start in French
            </Link>
            <Link
              href="/en/login"
              className="rounded-full border border-stone-300 bg-white px-6 py-3 font-body text-sm font-semibold text-slate-800 transition hover:border-teal-300 hover:text-teal-700"
            >
              Existing parent login
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              "Shared auth contracts between frontend, backend, and types",
              "Session restore survives refresh across protected routes",
              "Signup captures at least one learner before account creation",
            ].map((item) => (
              <div
                key={item}
                className="rounded-[22px] border border-stone-200 bg-white/72 px-4 py-4 font-body text-sm leading-6 text-slate-600 shadow-sm backdrop-blur-sm"
              >
                {item}
              </div>
            ))}
          </div>
        </div>

        <Card
          variant="elevated"
          padding="none"
          className="overflow-hidden border-stone-200 bg-white/94"
        >
          <div className="border-b border-stone-200/80 px-8 py-7">
            <p className="font-body text-[11px] font-semibold uppercase tracking-[0.22em] text-teal-700">
              Sprint 3 execution
            </p>
            <div className="mt-3 space-y-3">
              <h2 className="font-heading text-[2.45rem] font-semibold leading-[0.96] tracking-[-0.04em] text-slate-900">
                Parent onboarding checklist
              </h2>
              <p className="font-body text-base leading-7 text-slate-600">
                Shared contracts, GraphQL auth flow, session restore, and the
                authenticated header now run as one vertical slice.
              </p>
            </div>
          </div>

          <ol className="grid gap-3 px-6 py-6 sm:px-8">
            {[
              {
                step: "01",
                title: "Signup requires at least one student entry",
                body: "The parent account cannot be created until one learner is captured in the onboarding flow.",
              },
              {
                step: "02",
                title: "Login restores the same parent session",
                body: "Returning parents land back in the protected shell without rebuilding the session state manually.",
              },
              {
                step: "03",
                title: "Header menu exposes Learning, Account, and Logout",
                body: "Protected navigation is already wired for the next slices instead of staying trapped inside auth pages.",
              },
            ].map((item) => (
              <li
                key={item.step}
                className="grid gap-4 rounded-[24px] border border-stone-200 bg-stone-50/90 px-5 py-5 sm:grid-cols-[auto_1fr] sm:items-start"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-teal-700 font-body text-sm font-semibold text-white shadow-sm">
                  {item.step}
                </span>
                <div className="space-y-1.5">
                  <h3 className="font-heading text-xl font-semibold tracking-tight text-slate-900">
                    {item.title}
                  </h3>
                  <p className="font-body text-sm leading-6 text-slate-600">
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
