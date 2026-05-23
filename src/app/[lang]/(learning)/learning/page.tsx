import { Badge, Card } from "@/design-system";
import { getTranslator, type AppLang } from "@/i18n";

export default function LearningPage({
  params,
}: {
  params: { lang: AppLang };
}) {
  const t = getTranslator(params.lang);

  return (
    <section className="relative mx-auto w-full max-w-6xl overflow-hidden px-4 pb-16 pt-12 sm:px-6 lg:pb-20 lg:pt-16">
      <div className="pointer-events-none absolute left-[-4rem] top-8 h-56 w-56 rounded-full bg-amber-200/30 blur-3xl" />
      <div className="pointer-events-none absolute right-[-2rem] top-24 h-72 w-72 rounded-full bg-teal-100/40 blur-3xl" />

      <div className="relative space-y-8 lg:space-y-10">
        <div className="grid gap-6 lg:grid-cols-[1.03fr_0.97fr] lg:items-start">
          <div className="space-y-5 pt-4 lg:pt-8">
            <p className="font-body text-xs font-bold uppercase tracking-[0.24em] text-teal-700">
              {t("LearningPage.overline")}
            </p>
            <h1 className="max-w-[13ch] font-heading text-[clamp(2.7rem,4.8vw,4.95rem)] font-semibold leading-[0.93] tracking-[-0.045em] text-slate-900">
              {t("LearningPage.title")}
            </h1>
            <p className="max-w-2xl font-body text-[1.12rem] leading-8 text-slate-600 sm:text-[1.2rem]">
              {t("LearningPage.subtitle")}
            </p>
          </div>

          <Card
            variant="elevated"
            padding="xl"
            className="relative h-full overflow-hidden border-stone-200/80 bg-white/94"
          >
            <div className="pointer-events-none absolute right-0 top-0 h-40 w-40 rounded-full bg-teal-100/75 blur-3xl" />
            <div className="relative grid gap-6 sm:grid-cols-[minmax(0,1fr)_220px] sm:items-end">
              <div className="space-y-5">
                <Badge
                  label={t("LearningPage.sessionBadge")}
                  variant="success"
                  size="lg"
                />
                <div className="space-y-3">
                  <h2 className="max-w-xl font-heading text-[clamp(1.95rem,3vw,3.15rem)] font-semibold leading-[0.96] tracking-[-0.04em] text-slate-900">
                    {t("LearningPage.sessionTitle")}
                  </h2>
                  <p className="max-w-xl font-body text-base leading-7 text-slate-600">
                    {t("LearningPage.sessionBody")}
                  </p>
                </div>
              </div>

              <div className="hidden sm:block">
                <div className="grid gap-3 rounded-[24px] border border-teal-100/80 bg-white/82 px-4 py-4 shadow-sm">
                  <p className="font-body text-[11px] font-semibold uppercase tracking-[0.22em] text-teal-700">
                    {t("LearningPage.overline")}
                  </p>
                  <span className="mt-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-700 font-body text-sm font-semibold uppercase tracking-[0.18em] text-white shadow-sm">
                    EL
                  </span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <Card
          variant="highlight"
          padding="none"
          className="overflow-hidden border-teal-200/70 bg-white/90 shadow-card-lg"
        >
          <div className="grid gap-6 px-6 py-6 sm:px-8 sm:py-8 min-[720px]:grid-cols-[0.34fr_0.66fr] min-[720px]:items-end">
            <div className="relative min-h-[220px] overflow-hidden rounded-[26px] bg-gradient-to-br from-teal-700 via-teal-600 to-teal-500 p-6 text-white shadow-card-lg">
              <div className="pointer-events-none absolute -right-10 top-0 h-40 w-40 rounded-full bg-white/10 blur-3xl" />
              <div className="pointer-events-none absolute bottom-0 left-[-2rem] h-32 w-32 rounded-full bg-amber-300/20 blur-3xl" />
              <div className="relative flex h-full flex-col justify-between">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 font-body text-sm font-semibold uppercase tracking-[0.2em] text-white">
                  EL
                </span>
                <div className="space-y-3">
                  <p className="font-body text-xs font-semibold uppercase tracking-[0.24em] text-teal-50/90">
                    {t("LearningPage.handoffBadge")}
                  </p>
                  <div className="h-px w-16 bg-white/40" />
                </div>
              </div>
            </div>

            <div className="space-y-4 lg:pb-2">
              <h2 className="max-w-3xl font-heading text-[clamp(2rem,3.7vw,4rem)] font-semibold leading-[0.94] tracking-[-0.045em] text-slate-900">
                {t("LearningPage.handoffTitle")}
              </h2>
              <p className="max-w-2xl font-body text-base leading-8 text-slate-600 sm:text-lg">
                {t("LearningPage.handoffBody")}
              </p>
            </div>
          </div>
        </Card>
      </div>
    </section>
  );
}
