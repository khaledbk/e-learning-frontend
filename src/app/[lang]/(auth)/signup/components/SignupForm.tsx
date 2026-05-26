"use client";

import {
  LanguagePreference,
  Region,
  email,
  type CreateParentAccountInput,
  type StudentSignupInput,
} from "@e-learning/types";
import { useState, type ReactNode } from "react";
import { getTranslator, type AppLang } from "@/i18n";
import StudentCountField from "@/app/[lang]/(auth)/signup/components/StudentCountField";
import StudentEntryList from "@/app/[lang]/(auth)/signup/components/StudentEntryList";

interface SignupFormProps {
  lang: AppLang;
  onSubmit: (input: CreateParentAccountInput) => Promise<void>;
}

type SignupErrors = Partial<Record<string, string>>;

const regionOptions = Object.values(Region);
const languageOptions = Object.values(LanguagePreference);
type EditableStudentField = "name" | "grade";

export default function SignupForm({ lang, onSubmit }: SignupFormProps) {
  const t = getTranslator(lang);
  const [formState, setFormState] = useState({
    email: "",
    firstName: "",
    lastName: "",
    password: "",
    confirmPassword: "",
    region: Region.QC,
    languagePreference:
      lang === "fr" ? LanguagePreference.FR : LanguagePreference.EN,
    acceptTerms: false,
  });
  const [studentCount, setStudentCount] = useState(1);
  const [students, setStudents] = useState<StudentSignupInput[]>([
    { name: "", grade: 1 },
  ]);
  const [errors, setErrors] = useState<SignupErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const inputClassName =
    "h-10 rounded-[16px] border border-stone-200 bg-white px-4 text-[15px] font-medium text-slate-900 shadow-sm outline-none transition focus:border-teal-700 focus:ring-4 focus:ring-teal-100";
  const studentSummary = t("SignupForm.studentCountSummary", {
    count: students.length,
  });

  function updateStudentCount(nextCount: number) {
    const normalized = Number.isNaN(nextCount) ? 0 : Math.max(0, nextCount);
    setStudentCount(normalized);
    setStudents((current) => {
      if (normalized === current.length) {
        return current;
      }

      if (normalized < current.length) {
        return current.slice(0, normalized);
      }

      return [
        ...current,
        ...Array.from({ length: normalized - current.length }, () => ({
          name: "",
          grade: 1,
        })),
      ];
    });
  }

  function updateStudent(
    index: number,
    field: EditableStudentField,
    value: string,
  ) {
    setStudents((current) =>
      current.map((student, currentIndex) =>
        currentIndex === index
          ? {
              ...student,
              [field]: field === "grade" ? Number(value || 0) : value,
            }
          : student,
      ),
    );
  }

  function validateForm(): SignupErrors {
    const nextErrors: SignupErrors = {};

    try {
      email(formState.email.trim().toLowerCase());
    } catch {
      nextErrors.email = t("Validation.invalidEmail");
    }

    if (!formState.firstName.trim()) {
      nextErrors.firstName = t("Validation.firstNameRequired");
    }

    if (!formState.lastName.trim()) {
      nextErrors.lastName = t("Validation.lastNameRequired");
    }

    if (formState.password.length < 8) {
      nextErrors.password = t("Validation.passwordTooShort");
    }

    if (formState.password !== formState.confirmPassword) {
      nextErrors.confirmPassword = t("Validation.passwordMismatch");
    }

    if (students.length < 1) {
      nextErrors.students = t("Validation.studentsRequired");
    }

    if (
      students.some(
        (student) =>
          !student.name.trim() || student.grade < 1 || student.grade > 6,
      )
    ) {
      nextErrors.students = t("Validation.studentsInvalid");
    }

    if (!formState.acceptTerms) {
      nextErrors.acceptTerms = t("Validation.acceptTermsRequired");
    }

    return nextErrors;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateForm();

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);

    try {
      await onSubmit({
        email: email(formState.email.trim().toLowerCase()),
        firstName: formState.firstName.trim(),
        lastName: formState.lastName.trim(),
        password: formState.password,
        region: formState.region,
        languagePreference: formState.languagePreference,
        students: students.map((student) => ({
          name: student.name.trim(),
          grade: student.grade,
        })),
        acceptTerms: formState.acceptTerms,
      });
      setErrors({});
    } catch (error) {
      setErrors({
        form:
          error instanceof Error ? error.message : t("SignupForm.submitError"),
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="grid gap-2.5" onSubmit={handleSubmit}>
      <div className="space-y-1.5">
        <p className="font-body text-[10px] font-semibold uppercase tracking-[0.24em] text-teal-700">
          {t("SignupForm.eyebrow")}
        </p>
        <h2 className="font-heading text-[1.9rem] font-semibold leading-[0.98] tracking-[-0.04em] text-slate-900 lg:text-[2.05rem]">
          {t("SignupForm.title")}
        </h2>
        <p className="font-body text-[0.95rem] leading-6 text-slate-600">
          {t("SignupForm.subtitle")}
        </p>
      </div>

      {errors.form ? (
        <p className="rounded-[20px] border border-red-200 bg-red-50 px-4 py-3 font-body text-sm text-red-700">
          {errors.form}
        </p>
      ) : null}

      <div className="grid gap-2 md:grid-cols-2 md:gap-x-3 md:gap-y-2">
        <FormField
          label={t("SignupForm.email")}
          error={errors.email}
          input={
            <input
              type="email"
              aria-label={t("SignupForm.email")}
              value={formState.email}
              onChange={(event) =>
                setFormState((current) => ({
                  ...current,
                  email: event.target.value,
                }))
              }
              className={inputClassName}
            />
          }
        />
        <FormField
          label={t("SignupForm.firstName")}
          error={errors.firstName}
          input={
            <input
              type="text"
              aria-label={t("SignupForm.firstName")}
              value={formState.firstName}
              onChange={(event) =>
                setFormState((current) => ({
                  ...current,
                  firstName: event.target.value,
                }))
              }
              className={inputClassName}
            />
          }
        />
        <FormField
          label={t("SignupForm.lastName")}
          error={errors.lastName}
          input={
            <input
              type="text"
              aria-label={t("SignupForm.lastName")}
              value={formState.lastName}
              onChange={(event) =>
                setFormState((current) => ({
                  ...current,
                  lastName: event.target.value,
                }))
              }
              className={inputClassName}
            />
          }
        />
        <FormField
          label={t("SignupForm.region")}
          error={errors.region}
          input={
            <select
              aria-label={t("SignupForm.region")}
              value={formState.region}
              onChange={(event) =>
                setFormState((current) => ({
                  ...current,
                  region: event.target.value as Region,
                }))
              }
              className={inputClassName}
            >
              {regionOptions.map((regionOption) => (
                <option key={regionOption} value={regionOption}>
                  {regionOption}
                </option>
              ))}
            </select>
          }
        />
        <FormField
          label={t("SignupForm.password")}
          error={errors.password}
          input={
            <input
              type="password"
              aria-label={t("SignupForm.password")}
              value={formState.password}
              onChange={(event) =>
                setFormState((current) => ({
                  ...current,
                  password: event.target.value,
                }))
              }
              className={inputClassName}
            />
          }
        />
        <FormField
          label={t("SignupForm.confirmPassword")}
          error={errors.confirmPassword}
          input={
            <input
              type="password"
              aria-label={t("SignupForm.confirmPassword")}
              value={formState.confirmPassword}
              onChange={(event) =>
                setFormState((current) => ({
                  ...current,
                  confirmPassword: event.target.value,
                }))
              }
              className={inputClassName}
            />
          }
        />
      </div>

      <div className="grid gap-2 md:grid-cols-2 md:items-start">
        <fieldset className="grid min-w-0 gap-2 rounded-[20px] border border-stone-200 bg-stone-50/80 p-2.5">
          <legend className="font-body text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
            {t("SignupForm.languagePreference")}
          </legend>
          <div className="flex flex-wrap gap-2">
            {languageOptions.map((languageOption) => {
              const label =
                languageOption === LanguagePreference.FR
                  ? t("SignupForm.languageOptionFr")
                  : t("SignupForm.languageOptionEn");

              return (
                <label
                  key={languageOption}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 font-body text-sm font-semibold transition ${
                    formState.languagePreference === languageOption
                      ? "border-teal-200 bg-teal-50 text-teal-700"
                      : "border-stone-200 bg-white text-slate-700 hover:border-teal-200"
                  }`}
                >
                  <input
                    type="radio"
                    name="languagePreference"
                    value={languageOption}
                    checked={formState.languagePreference === languageOption}
                    onChange={() =>
                      setFormState((current) => ({
                        ...current,
                        languagePreference: languageOption,
                      }))
                    }
                    className="h-4 w-4 accent-teal-700"
                  />
                  {label}
                </label>
              );
            })}
          </div>
        </fieldset>
        <StudentCountField
          lang={lang}
          value={studentCount}
          onChange={updateStudentCount}
        />
      </div>

      <section className="grid gap-2 rounded-[20px] border border-stone-200 bg-stone-50/80 p-2.5">
        <div className="grid gap-1 sm:flex sm:items-start sm:justify-between sm:gap-6">
          <div className="space-y-0.5">
            <h3 className="font-heading text-base font-semibold tracking-tight text-slate-900">
              {t("SignupForm.studentsHeading")}
            </h3>
            <p className="font-body text-xs leading-5 text-slate-600">
              {t("SignupForm.studentsHint")}
            </p>
          </div>
          <p className="font-body text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
            {studentSummary}
          </p>
        </div>
        <StudentEntryList
          lang={lang}
          students={students}
          onChange={updateStudent}
        />
        {errors.students ? (
          <p className="font-body text-sm text-red-600">{errors.students}</p>
        ) : null}
      </section>

      <div className="grid gap-2 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-4">
        <div className="space-y-2">
          <label className="inline-flex items-center gap-3 font-body text-sm text-slate-700">
            <input
              type="checkbox"
              aria-label={t("SignupForm.acceptTerms")}
              checked={formState.acceptTerms}
              onChange={(event) =>
                setFormState((current) => ({
                  ...current,
                  acceptTerms: event.target.checked,
                }))
              }
              className="h-4 w-4 rounded border-stone-300 accent-teal-700"
            />
            <span>{t("SignupForm.acceptTerms")}</span>
          </label>
          {errors.acceptTerms ? (
            <p className="font-body text-sm text-red-600">
              {errors.acceptTerms}
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-full bg-teal-700 px-5 py-2.5 font-body text-sm font-semibold text-white shadow-card-lg transition hover:-translate-y-px hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60 sm:min-w-[12rem]"
        >
          {isSubmitting ? t("SignupForm.submitting") : t("SignupForm.submit")}
        </button>
      </div>
    </form>
  );
}

function FormField({
  label,
  error,
  input,
}: {
  label: string;
  error?: string;
  input: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="font-body text-[13px] font-semibold text-slate-700">
        {label}
      </label>
      {input}
      {error ? <p className="font-body text-sm text-red-600">{error}</p> : null}
    </div>
  );
}
