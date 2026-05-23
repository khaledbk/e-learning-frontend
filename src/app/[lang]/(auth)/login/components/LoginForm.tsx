"use client";

import { email, type LoginParentInput } from "@e-learning/types";
import { useState } from "react";
import { Badge, SectionHeader } from "@/design-system";
import { authCopy, type AppLang } from "@/lib/locales";

interface LoginFormProps {
  lang: AppLang;
  onSubmit: (input: LoginParentInput) => Promise<void>;
}

export default function LoginForm({ lang, onSubmit }: LoginFormProps) {
  const copy = authCopy[lang];
  const [emailValue, setEmailValue] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    try {
      setIsSubmitting(true);
      await onSubmit({
        email: email(emailValue.trim().toLowerCase()),
        password
      });
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "Unable to sign in."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="grid gap-6" onSubmit={handleSubmit}>
      <div className="space-y-4">
        <Badge label={copy.headerKicker} variant="primary" />
        <SectionHeader
          overline={copy.headerKicker}
          title={copy.loginTitle}
          subtitle={copy.loginSubtitle}
        />
      </div>

      {error ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 font-body text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <label className="flex flex-col gap-2 font-body text-sm font-semibold text-slate-700">
        {copy.email}
        <input
          type="email"
          aria-label={copy.email}
          value={emailValue}
          onChange={(event) => setEmailValue(event.target.value)}
          className="h-12 rounded-2xl border border-slate-200 bg-white px-4 text-base font-medium text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
        />
      </label>

      <label className="flex flex-col gap-2 font-body text-sm font-semibold text-slate-700">
        {copy.password}
        <input
          type="password"
          aria-label={copy.password}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="h-12 rounded-2xl border border-slate-200 bg-white px-4 text-base font-medium text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
        />
      </label>

      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-full bg-slate-900 px-6 py-3 font-body text-sm font-semibold text-white shadow-card-lg transition hover:-translate-y-px hover:bg-slate-950 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Signing in..." : copy.signIn}
      </button>
    </form>
  );
}
