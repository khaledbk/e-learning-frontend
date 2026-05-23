import type { ReactNode } from "react";
import { Badge } from "@/design-system";
import { authCopy, type AppLang } from "@/lib/locales";

export default function AuthLayout({
  children,
  params
}: {
  children: ReactNode;
  params: { lang: AppLang };
}) {
  const copy = authCopy[params.lang];

  return (
    <section className="mx-auto flex w-full max-w-6xl px-4 py-10 sm:px-6 lg:min-h-[calc(100vh-88px)] lg:items-center">
      <div className="grid w-full overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-card-xl lg:grid-cols-[0.95fr_1.05fr]">
        <aside className="relative hidden overflow-hidden bg-[linear-gradient(135deg,#3730A3_0%,#4F46E5_42%,#6366F1_72%,#818CF8_100%)] px-10 py-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.18),transparent_40%)]" />
          <div className="relative z-10 space-y-4">
            <Badge label={copy.headerKicker} variant="accent" />
            <h1 className="max-w-md font-heading text-5xl font-semibold tracking-tight">
              Build a learning home that remembers your family.
            </h1>
            <p className="max-w-md font-body text-lg text-indigo-50/92">
              Region-aware, bilingual, and ready for the first protected parent
              experience.
            </p>
          </div>
          <div className="relative z-10 grid gap-3">
            {[
              "Quebec-first onboarding with FR/EN preferences",
              "At least one student captured during signup",
              "Authenticated shell after signup or login"
            ].map((item) => (
              <div
                key={item}
                className="rounded-2xl border border-white/20 bg-white/10 px-4 py-4 font-body text-sm text-white/92 backdrop-blur-sm"
              >
                {item}
              </div>
            ))}
          </div>
        </aside>

        <div className="bg-white px-4 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-12">
          {children}
        </div>
      </div>
    </section>
  );
}
