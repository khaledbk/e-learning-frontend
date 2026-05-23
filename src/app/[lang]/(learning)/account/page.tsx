import { Badge, Card, SectionHeader } from "@/design-system";

export default function AccountPage() {
  return (
    <section className="mx-auto flex w-full max-w-6xl px-4 py-10 sm:px-6">
      <div className="grid w-full gap-6">
        <SectionHeader
          overline="Account"
          title="Parent account overview"
          subtitle="This placeholder route proves the authenticated header menu can navigate beyond the learning page."
        />
        <Card variant="default" padding="xl">
          <div className="flex flex-col gap-4">
            <Badge label="Protected route" variant="accent" />
            <p className="font-body text-base text-slate-600">
              Account settings, student management, and subscription details can
              layer onto this route group without changing the auth shell.
            </p>
          </div>
        </Card>
      </div>
    </section>
  );
}
