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
  const highlights = [
    t("AuthShell.regionHighlight"),
    t("AuthShell.studentHighlight"),
    t("AuthShell.sessionHighlight"),
  ];

  return (
    <section className="mx-auto flex w-full max-w-6xl px-4 py-4 sm:px-6 sm:py-5 lg:min-h-[calc(100vh-88px)] lg:items-center">
      <div className="grid w-full overflow-hidden rounded-[32px] border border-stone-200/80 bg-[rgba(255,253,248,0.92)] shadow-card-xl lg:min-h-[560px] lg:grid-cols-[0.92fr_1.08fr]">
        <aside className="relative hidden overflow-hidden border-r border-white/15 bg-[linear-gradient(160deg,#0F766E_0%,#0F8A7C_54%,#155E75_100%)] px-8 py-8 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.18),transparent_42%)]" />
          <div className="absolute -left-16 bottom-10 h-52 w-52 rounded-full bg-white/10 blur-3xl" />
          <div className="relative z-10 space-y-4">
            <p className="font-body text-[11px] font-semibold uppercase tracking-[0.24em] text-white/72">
              {t("AuthShell.eyebrow")}
            </p>
            <h1 className="max-w-md font-heading text-[clamp(2rem,2.7vw,3.35rem)] font-semibold leading-[0.95] tracking-[-0.04em]">
              {t("AuthShell.title")}
            </h1>
            <p className="max-w-md font-body text-[0.97rem] leading-6 text-white/84">
              {t("AuthShell.subtitle")}
            </p>
          </div>
          <div className="relative z-10 flex flex-wrap gap-2.5">
            {highlights.map((item) => (
              <div
                key={item}
                className="rounded-full border border-white/16 bg-white/10 px-3.5 py-2 font-body text-sm font-medium leading-5 text-white/92 backdrop-blur-sm"
              >
                {item}
              </div>
            ))}
          </div>
        </aside>

        <div className="bg-white/88 px-5 py-5 sm:px-7 sm:py-6 lg:flex lg:items-center lg:px-8 lg:py-6">
          <div className="mx-auto w-full max-w-[32rem]">{children}</div>
        </div>
      </div>
    </section>
  );
}
