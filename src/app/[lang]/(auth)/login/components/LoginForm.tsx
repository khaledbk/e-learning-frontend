"use client";

import { email, type LoginParentInput } from "@e-learning/types";
import { useState } from "react";
import { getTranslator, type AppLang } from "@/i18n";

interface LoginFormProps {
  lang: AppLang;
  onSubmit: (input: LoginParentInput) => Promise<void>;
}

export default function LoginForm({ lang, onSubmit }: LoginFormProps) {
  const t = getTranslator(lang);
  const [emailValue, setEmailValue] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fieldClassName =
    "h-10 rounded-[16px] border border-stone-200 bg-white px-4 text-[15px] font-medium text-slate-900 shadow-sm outline-none transition focus:border-teal-700 focus:ring-4 focus:ring-teal-100";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    try {
      setIsSubmitting(true);
      await onSubmit({
        email: email(emailValue.trim().toLowerCase()),
        password,
      });
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : t("LoginForm.submitError"),
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="grid gap-4" onSubmit={handleSubmit}>
      <div className="space-y-1.5">
        <p className="font-body text-[11px] font-semibold uppercase tracking-[0.24em] text-teal-700">
          {t("LoginForm.eyebrow")}
        </p>
        <h2 className="font-heading text-[2rem] font-semibold leading-[0.98] tracking-[-0.04em] text-slate-900 sm:text-[2.15rem]">
          {t("LoginForm.title")}
        </h2>
        <p className="font-body text-[0.98rem] leading-6 text-slate-600">
          {t("LoginForm.subtitle")}
        </p>
      </div>

      {error ? (
        <p className="rounded-[20px] border border-red-200 bg-red-50 px-4 py-3 font-body text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <label className="flex flex-col gap-2 font-body text-sm font-semibold text-slate-700">
        {t("LoginForm.email")}
        <input
          type="email"
          aria-label={t("LoginForm.email")}
          value={emailValue}
          onChange={(event) => setEmailValue(event.target.value)}
          className={fieldClassName}
        />
      </label>

      <label className="flex flex-col gap-2 font-body text-sm font-semibold text-slate-700">
        {t("LoginForm.password")}
        <input
          type="password"
          aria-label={t("LoginForm.password")}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className={fieldClassName}
        />
      </label>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-full bg-teal-700 px-6 py-2.5 font-body text-sm font-semibold text-white shadow-card-lg transition hover:-translate-y-px hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? t("LoginForm.submitting") : t("LoginForm.submit")}
      </button>
    </form>
  );
}
