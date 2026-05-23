"use client";

import { startTransition } from "react";
import { useRouter } from "next/navigation";
import SignupForm from "@/app/[lang]/(auth)/signup/components/SignupForm";
import { useAuth } from "@/components/auth/AuthProvider";
import type { AppLang } from "@/lib/locales";

export default function SignupPage({
  params
}: {
  params: { lang: AppLang };
}) {
  const router = useRouter();
  const { registerParent } = useAuth();

  return (
    <SignupForm
      lang={params.lang}
      onSubmit={async (input) => {
        await registerParent(input);
        startTransition(() => {
          router.push(`/${params.lang}/learning`);
        });
      }}
    />
  );
}
