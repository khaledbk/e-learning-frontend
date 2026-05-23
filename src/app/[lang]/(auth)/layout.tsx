import type { ReactNode } from "react";
import { getTranslator, type AppLang } from "@/i18n";

export default function AuthLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: { lang: AppLang };
}) {
  const t = getTranslator(params.lang);

  return (
    <section className="mx-auto flex w-full max-w-6xl px-4 py-6 sm:px-6 lg:min-h-[calc(100vh-88px)] lg:items-center">
      <div className="grid w-full overflow-hidden rounded-[32px] border border-stone-200/80 bg-[rgba(255,253,248,0.92)] shadow-card-xl lg:min-h-[620px] lg:grid-cols-[0.94fr_1.06fr]">
        <aside className="relative hidden overflow-hidden border-r border-white/15 bg-[linear-gradient(160deg,#0F766E_0%,#0F8A7C_54%,#155E75_100%)] px-10 py-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.18),transparent_42%)]" />
          <div className="absolute -left-16 bottom-10 h-52 w-52 rounded-full bg-white/10 blur-3xl" />
          <div className="relative z-10 space-y-5">
            <p className="font-body text-[11px] font-semibold uppercase tracking-[0.24em] text-white/72">
              {t("AuthShell.eyebrow")}
            </p>
            <h1 className="max-w-md font-heading text-[clamp(2.45rem,3vw,3.85rem)] font-semibold leading-[0.94] tracking-[-0.04em]">
              {t("AuthShell.title")}
            </h1>
            <p className="max-w-md font-body text-[1.02rem] leading-7 text-white/84">
              {t("AuthShell.subtitle")}
            </p>
          </div>
          <div className="relative z-10 grid gap-3">
            {[
              t("AuthShell.regionHighlight"),
              t("AuthShell.studentHighlight"),
              t("AuthShell.sessionHighlight"),
            ].map((item) => (
              <div
                key={item}
                className="rounded-[22px] border border-white/18 bg-white/10 px-4 py-4 font-body text-sm leading-6 text-white/92 backdrop-blur-sm"
              >
                {item}
              </div>
            ))}
          </div>
        </aside>

        <div className="bg-white/88 px-5 py-6 sm:px-8 sm:py-8 lg:flex lg:items-center lg:px-10 lg:py-8">
          <div className="mx-auto w-full max-w-[34rem]">{children}</div>
        </div>
      </div>
    </section>
  );
}
