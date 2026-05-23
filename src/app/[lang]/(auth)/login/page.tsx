"use client";

import { startTransition } from "react";
import { useRouter } from "next/navigation";
import LoginForm from "@/app/[lang]/(auth)/login/components/LoginForm";
import { useAuth } from "@/components/auth/AuthProvider";
import type { AppLang } from "@/lib/locales";

export default function LoginPage({
  params
}: {
  params: { lang: AppLang };
}) {
  const router = useRouter();
  const { loginParent } = useAuth();

  return (
    <LoginForm
      lang={params.lang}
      onSubmit={async (input) => {
        await loginParent(input);
        startTransition(() => {
          router.push(`/${params.lang}/learning`);
        });
      }}
    />
  );
}
