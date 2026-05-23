"use client";

import { startTransition } from "react";
import { useParams, useRouter } from "next/navigation";
import SignupForm from "@/app/[lang]/(auth)/signup/components/SignupForm";
import { useAuth } from "@/components/auth/AuthProvider";
import { defaultAppLang, isAppLang, type AppLang } from "@/i18n";

export default function SignupPage() {
  const router = useRouter();
  const params = useParams<{ lang?: string }>();
  const { registerParent } = useAuth();
  const requestedLang = params?.lang ?? "";
  const lang: AppLang = isAppLang(requestedLang)
    ? requestedLang
    : defaultAppLang;

  return (
    <SignupForm
      lang={lang}
      onSubmit={async (input) => {
        await registerParent(input);
        startTransition(() => {
          router.push(`/${lang}/learning`);
        });
      }}
    />
  );
}
