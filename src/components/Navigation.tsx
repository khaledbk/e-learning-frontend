"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Badge } from "@/design-system";
import { AuthenticatedHeader } from "@/components/auth/AuthenticatedHeader";
import { useAuth } from "@/components/auth/AuthProvider";
import { getLangFromPathname, getTranslator } from "@/i18n";

export default function Navigation() {
  const pathname = usePathname();
  const router = useRouter();
  const lang = getLangFromPathname(pathname);
  const t = getTranslator(lang);
  const { session, status, logoutParent } = useAuth();
  const isProtectedRoute =
    pathname !== null && /\/(fr|en)\/(learning|account)(\/|$)/i.test(pathname);

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-[rgba(255,253,248,0.88)] backdrop-blur-xl">
      <nav
        aria-label="Primary"
        className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6"
      >
        <Link
          href="/"
          className="flex items-center gap-3 text-slate-900 transition hover:text-teal-700"
        >
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-700 text-sm font-bold uppercase tracking-[0.2em] text-white shadow-card-md">
            EL
          </span>
          <span className="flex flex-col">
            <span className="font-heading text-lg font-semibold tracking-tight">
              {t("Navigation.productName")}
            </span>
            <span className="font-body text-xs uppercase tracking-[0.22em] text-slate-500">
              {t("Navigation.productSubtitle")}
            </span>
          </span>
        </Link>

        <div className="flex items-center gap-3">
          {status === "loading" && isProtectedRoute ? (
            <Badge label={t("Navigation.sessionLoading")} variant="muted" />
          ) : session ? (
            <AuthenticatedHeader
              lang={lang}
              firstName={session.parent.firstName}
              onLogout={async () => {
                await logoutParent();
                router.push(`/${lang}/login`);
              }}
            />
          ) : (
            <>
              <Link
                href={`/${lang}/signup`}
                className="rounded-full border border-teal-200 bg-teal-50 px-4 py-2 font-body text-sm font-semibold text-teal-700 transition hover:bg-teal-100"
              >
                {t("Navigation.signup")}
              </Link>
              <Link
                href={`/${lang}/login`}
                className="rounded-full bg-slate-900 px-4 py-2 font-body text-sm font-semibold text-white shadow-card-md transition hover:-translate-y-px hover:bg-slate-800 hover:shadow-card-lg"
              >
                {t("Navigation.login")}
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
