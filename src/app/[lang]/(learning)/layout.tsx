import type { ReactNode } from "react";
import { ProtectedShell } from "@/components/auth/ProtectedShell";
import type { AppLang } from "@/i18n";

export default function LearningLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: { lang: AppLang };
}) {
  return <ProtectedShell lang={params.lang}>{children}</ProtectedShell>;
}
