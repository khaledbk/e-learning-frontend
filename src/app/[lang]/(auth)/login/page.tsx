"use client";

import { startTransition } from "react";
import { useParams, useRouter } from "next/navigation";
import LoginForm from "@/app/[lang]/(auth)/login/components/LoginForm";
import { useAuth } from "@/components/auth/AuthProvider";
import { defaultAppLang, isAppLang } from "@/i18n";

export default function LoginPage() {
  const router = useRouter();
  const params = useParams<{ lang?: string }>();
  const { loginParent } = useAuth();
  const requestedLang = params?.lang ?? "";
  const lang = isAppLang(requestedLang) ? requestedLang : defaultAppLang;

  return (
    <LoginForm
      lang={lang}
      onSubmit={async (input) => {
        await loginParent(input);
        startTransition(() => {
          router.push(`/${lang}/learning`);
        });
      }}
    />
  );
}
