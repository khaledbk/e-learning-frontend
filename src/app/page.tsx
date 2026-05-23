import Link from "next/link";
import { Badge, Card, SectionHeader } from "@/design-system";

export default function HomePage() {
  return (
    <section className="mx-auto flex min-h-[calc(100vh-88px)] w-full max-w-6xl items-center px-4 py-16 sm:px-6">
      <div className="grid w-full gap-10 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="flex flex-col justify-center gap-6">
          <Badge label="Sprint 3 · Parent onboarding" variant="primary" size="lg" />
          <SectionHeader
            overline="Parent Accounts"
            title="Signup, login, and the first authenticated shell are live."
            subtitle="Create a parent account, add at least one student, and continue into the protected learning space without losing your session on refresh."
          />
          <div className="flex flex-wrap gap-3">
            <Link
              href="/fr/signup"
              className="rounded-full bg-indigo-600 px-6 py-3 font-body text-sm font-semibold text-white shadow-card-lg transition hover:-translate-y-px hover:bg-indigo-700"
            >
              Start in French
            </Link>
            <Link
              href="/en/login"
              className="rounded-full border border-slate-300 bg-white px-6 py-3 font-body text-sm font-semibold text-slate-800 transition hover:border-indigo-300 hover:text-indigo-700"
            >
              Existing parent login
            </Link>
          </div>
        </div>

        <Card variant="elevated" padding="xl" className="animate-slide-up">
          <div className="flex h-full flex-col gap-6">
            <div className="flex items-center justify-between">
              <Badge label="Design-aligned" variant="accent" />
              <Badge label="Responsive" variant="success" />
            </div>
            <div className="space-y-3">
              <h2 className="font-heading text-3xl font-semibold tracking-tight text-slate-900">
                Parent onboarding checklist
              </h2>
              <p className="font-body text-base text-slate-600">
                Shared contracts, GraphQL auth flow, session restore, and the
                authenticated header now run as one vertical slice.
              </p>
            </div>
            <div className="grid gap-3">
              {[
                "Signup requires at least one student entry",
                "Login restores the same parent session",
                "Header menu exposes Learning, Account, and Logout"
              ].map((item) => (
                <div
                  key={item}
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 font-body text-sm text-slate-700"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </section>
  );
}
