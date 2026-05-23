"use client";

import {
  LanguagePreference,
  Region,
  email,
  type CreateParentAccountInput,
  type StudentSignupInput
} from "@e-learning/types";
import { useMemo, useState, type ReactNode } from "react";
import { Badge, SectionHeader } from "@/design-system";
import { authCopy, type AppLang } from "@/lib/locales";
import StudentCountField from "./StudentCountField";
import StudentEntryList from "./StudentEntryList";

interface SignupFormProps {
  lang: AppLang;
  onSubmit: (input: CreateParentAccountInput) => Promise<void>;
}

type SignupErrors = Partial<Record<string, string>>;

const regionOptions = Object.values(Region);
const languageOptions = Object.values(LanguagePreference);

export default function SignupForm({ lang, onSubmit }: SignupFormProps) {
  const copy = authCopy[lang];
  const [formState, setFormState] = useState({
    email: "",
    firstName: "",
    lastName: "",
    password: "",
    confirmPassword: "",
    region: Region.QC,
    languagePreference:
      lang === "fr" ? LanguagePreference.FR : LanguagePreference.EN,
    acceptTerms: false
  });
  const [studentCount, setStudentCount] = useState(1);
  const [students, setStudents] = useState<StudentSignupInput[]>([
    { name: "", ageGrade: 1 }
  ]);
  const [errors, setErrors] = useState<SignupErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const studentSummary = useMemo(
    () => `${students.length} student${students.length === 1 ? "" : "s"}`,
    [students.length]
  );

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
          ageGrade: 1
        }))
      ];
    });
  }

  function updateStudent(
    index: number,
    field: keyof StudentSignupInput,
    value: string
  ) {
    setStudents((current) =>
      current.map((student, currentIndex) =>
        currentIndex === index
          ? {
              ...student,
              [field]:
                field === "ageGrade" ? Number(value || 0) : value
            }
          : student
      )
    );
  }

  function validateForm(): SignupErrors {
    const nextErrors: SignupErrors = {};

    try {
      email(formState.email.trim().toLowerCase());
    } catch {
      nextErrors.email = "Please enter a valid email.";
    }

    if (!formState.firstName.trim()) {
      nextErrors.firstName = "First name is required.";
    }

    if (!formState.lastName.trim()) {
      nextErrors.lastName = "Last name is required.";
    }

    if (formState.password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters.";
    }

    if (formState.password !== formState.confirmPassword) {
      nextErrors.confirmPassword = "Passwords must match.";
    }

    if (students.length < 1) {
      nextErrors.students = "At least one student is required.";
    }

    if (
      students.some(
        (student) => !student.name.trim() || student.ageGrade < 1 || student.ageGrade > 12
      )
    ) {
      nextErrors.students = "Each student needs a name and age grade.";
    }

    if (!formState.acceptTerms) {
      nextErrors.acceptTerms = "You must accept the terms.";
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
          ageGrade: student.ageGrade
        })),
        acceptTerms: formState.acceptTerms
      });
      setErrors({});
    } catch (error) {
      setErrors({
        form:
          error instanceof Error ? error.message : "Unable to create account."
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="grid gap-6" onSubmit={handleSubmit}>
      <div className="space-y-4">
        <Badge label={studentSummary} variant="primary" />
        <SectionHeader
          overline={copy.headerKicker}
          title={copy.signupTitle}
          subtitle={copy.signupSubtitle}
        />
      </div>

      {errors.form ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 font-body text-sm text-red-700">
          {errors.form}
        </p>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <FormField
          label={copy.email}
          error={errors.email}
          input={
            <input
              type="email"
              aria-label={copy.email}
              value={formState.email}
              onChange={(event) =>
                setFormState((current) => ({
                  ...current,
                  email: event.target.value
                }))
              }
              className="h-12 rounded-2xl border border-slate-200 bg-white px-4 text-base font-medium text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
            />
          }
        />
        <FormField
          label={copy.firstName}
          error={errors.firstName}
          input={
            <input
              type="text"
              aria-label={copy.firstName}
              value={formState.firstName}
              onChange={(event) =>
                setFormState((current) => ({
                  ...current,
                  firstName: event.target.value
                }))
              }
              className="h-12 rounded-2xl border border-slate-200 bg-white px-4 text-base font-medium text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
            />
          }
        />
        <FormField
          label={copy.lastName}
          error={errors.lastName}
          input={
            <input
              type="text"
              aria-label={copy.lastName}
              value={formState.lastName}
              onChange={(event) =>
                setFormState((current) => ({
                  ...current,
                  lastName: event.target.value
                }))
              }
              className="h-12 rounded-2xl border border-slate-200 bg-white px-4 text-base font-medium text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
            />
          }
        />
        <FormField
          label={copy.region}
          error={errors.region}
          input={
            <select
              aria-label={copy.region}
              value={formState.region}
              onChange={(event) =>
                setFormState((current) => ({
                  ...current,
                  region: event.target.value as Region
                }))
              }
              className="h-12 rounded-2xl border border-slate-200 bg-white px-4 text-base font-medium text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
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
          label={copy.password}
          error={errors.password}
          input={
            <input
              type="password"
              aria-label={copy.password}
              value={formState.password}
              onChange={(event) =>
                setFormState((current) => ({
                  ...current,
                  password: event.target.value
                }))
              }
              className="h-12 rounded-2xl border border-slate-200 bg-white px-4 text-base font-medium text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
            />
          }
        />
        <FormField
          label={copy.confirmPassword}
          error={errors.confirmPassword}
          input={
            <input
              type="password"
              aria-label={copy.confirmPassword}
              value={formState.confirmPassword}
              onChange={(event) =>
                setFormState((current) => ({
                  ...current,
                  confirmPassword: event.target.value
                }))
              }
              className="h-12 rounded-2xl border border-slate-200 bg-white px-4 text-base font-medium text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
            />
          }
        />
      </div>

      <fieldset className="grid gap-3">
        <legend className="font-body text-sm font-semibold text-slate-700">
          {copy.languagePreference}
        </legend>
        <div className="flex flex-wrap gap-3">
          {languageOptions.map((languageOption) => (
            <label
              key={languageOption}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 font-body text-sm font-semibold transition ${
                formState.languagePreference === languageOption
                  ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                  : "border-slate-200 bg-white text-slate-700 hover:border-indigo-200"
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
                    languagePreference: languageOption
                  }))
                }
                className="h-4 w-4 accent-indigo-600"
              />
              {languageOption}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4">
        <StudentCountField
          lang={lang}
          value={studentCount}
          onChange={updateStudentCount}
        />
        <StudentEntryList lang={lang} students={students} onChange={updateStudent} />
        {errors.students ? (
          <p className="font-body text-sm text-red-600">{errors.students}</p>
        ) : null}
      </div>

      <label className="inline-flex items-center gap-3 font-body text-sm text-slate-700">
        <input
          type="checkbox"
          aria-label={copy.acceptTerms}
          checked={formState.acceptTerms}
          onChange={(event) =>
            setFormState((current) => ({
              ...current,
              acceptTerms: event.target.checked
            }))
          }
          className="h-4 w-4 rounded border-slate-300 accent-indigo-600"
        />
        <span>{copy.acceptTerms}</span>
      </label>
      {errors.acceptTerms ? (
        <p className="font-body text-sm text-red-600">{errors.acceptTerms}</p>
      ) : null}

      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-full bg-indigo-600 px-6 py-3 font-body text-sm font-semibold text-white shadow-card-lg transition hover:-translate-y-px hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Creating..." : copy.createAccount}
      </button>
    </form>
  );
}

function FormField({
  label,
  error,
  input
}: {
  label: string;
  error?: string;
  input: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label className="font-body text-sm font-semibold text-slate-700">
        {label}
      </label>
      {input}
      {error ? <p className="font-body text-sm text-red-600">{error}</p> : null}
    </div>
  );
}
