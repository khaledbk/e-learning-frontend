"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import type { AppLang } from "@/lib/locales";
import { authCopy } from "@/lib/locales";

interface ProtectedShellProps {
  lang: AppLang;
  children: ReactNode;
}

export function ProtectedShell({ lang, children }: ProtectedShellProps) {
  const router = useRouter();
  const { session, status } = useAuth();

  useEffect(() => {
    if (status === "ready" && !session) {
      router.replace(`/${lang}/login`);
    }
  }, [lang, router, session, status]);

  if (status === "loading") {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-5xl items-center justify-center px-6">
        <p className="font-body text-lg text-slate-600">
          {authCopy[lang].sessionLoading}
        </p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-5xl items-center justify-center px-6">
        <p className="font-body text-lg text-slate-600">
          {authCopy[lang].redirecting}
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
