import { Badge, Card, SectionHeader } from "@/design-system";
import { getTranslator, type AppLang } from "@/i18n";

export default function AccountPage({ params }: { params: { lang: AppLang } }) {
  const t = getTranslator(params.lang);

  return (
    <section className="mx-auto flex w-full max-w-6xl px-4 py-10 sm:px-6">
      <div className="grid w-full gap-6">
        <SectionHeader
          overline={t("AccountPage.overline")}
          title={t("AccountPage.title")}
          subtitle={t("AccountPage.subtitle")}
        />
        <Card variant="default" padding="xl">
          <div className="flex flex-col gap-4">
            <Badge label={t("AccountPage.badge")} variant="accent" />
            <p className="font-body text-base text-slate-600">
              {t("AccountPage.body")}
            </p>
          </div>
        </Card>
      </div>
    </section>
  );
}
