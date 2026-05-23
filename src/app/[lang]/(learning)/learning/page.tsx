import { Badge, Card, SectionHeader } from "@/design-system";

export default function LearningPage() {
  return (
    <section className="mx-auto flex w-full max-w-6xl px-4 py-10 sm:px-6">
      <div className="grid w-full gap-6">
        <SectionHeader
          overline="Learning"
          title="Your authenticated shell is ready."
          subtitle="Session restore, header menu, and the first protected learning route are now wired together."
        />
        <div className="grid gap-6 lg:grid-cols-2">
          <Card variant="elevated" padding="xl">
            <div className="space-y-4">
              <Badge label="Session restored" variant="success" />
              <h2 className="font-heading text-3xl font-semibold text-slate-900">
                Continue from where you left off
              </h2>
              <p className="font-body text-base text-slate-600">
                Refresh-safe session state now hydrates the learning shell and
                keeps the parent menu in sync across routes.
              </p>
            </div>
          </Card>
          <Card variant="highlight" padding="xl">
            <div className="space-y-4">
              <Badge label="Next sprint handoff" variant="primary" />
              <h2 className="font-heading text-3xl font-semibold text-slate-900">
                Exam generation can plug in here next.
              </h2>
              <p className="font-body text-base text-slate-600">
                The onboarding contract, protected layout, and account shell are
                ready for the next vertical slice.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
