"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { getTranslator, type AppLang } from "@/i18n";

interface ProtectedShellProps {
  lang: AppLang;
  children: ReactNode;
}

export function ProtectedShell({ lang, children }: ProtectedShellProps) {
  const router = useRouter();
  const { session, status } = useAuth();
  const t = getTranslator(lang);

  useEffect(() => {
    if (status === "ready" && !session) {
      router.replace(`/${lang}/login`);
    }
  }, [lang, router, session, status]);

  if (status === "loading") {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-5xl items-center justify-center px-6">
        <p className="font-body text-lg text-slate-600">
          {t("ProtectedShell.sessionLoading")}
        </p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-5xl items-center justify-center px-6">
        <p className="font-body text-lg text-slate-600">
          {t("ProtectedShell.redirecting")}
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
