"use client";

import type { StudentSignupInput } from "@e-learning/types";
import { getTranslator, type AppLang } from "@/i18n";

type EditableStudentField = "name" | "grade";

interface StudentEntryListProps {
  lang: AppLang;
  students: StudentSignupInput[];
  onChange: (index: number, field: EditableStudentField, value: string) => void;
}

export default function StudentEntryList({
  lang,
  students,
  onChange,
}: StudentEntryListProps) {
  const t = getTranslator(lang);
  const gradeOptions = Array.from({ length: 6 }, (_, index) => index + 1);

  if (students.length === 0) {
    return null;
  }

  return (
    <div className="grid gap-2">
      {students.map((student, index) => (
        <div
          key={`student-${index + 1}`}
          className="grid gap-2 rounded-[20px] border border-stone-200 bg-white p-2.5 sm:grid-cols-[1.35fr_0.75fr]"
        >
          <label className="flex flex-col gap-1.5 font-body text-[13px] font-semibold text-slate-700">
            {t("SignupForm.studentName", { index: index + 1 })}
            <input
              type="text"
              aria-label={t("SignupForm.studentName", { index: index + 1 })}
              value={student.name}
              onChange={(event) => onChange(index, "name", event.target.value)}
              className="h-[42px] rounded-[18px] border border-stone-200 bg-white px-4 text-[15px] font-medium text-slate-900 outline-none transition focus:border-teal-700 focus:ring-4 focus:ring-teal-100"
            />
          </label>

          <label className="flex flex-col gap-1.5 font-body text-[13px] font-semibold text-slate-700">
            {t("SignupForm.studentGrade")}
            <select
              aria-label={t("SignupForm.studentGrade")}
              value={student.grade}
              onChange={(event) =>
                onChange(index, "grade", event.target.value)
              }
              className="h-[42px] rounded-[18px] border border-stone-200 bg-white px-4 text-[15px] font-medium text-slate-900 outline-none transition focus:border-teal-700 focus:ring-4 focus:ring-teal-100"
            >
              {gradeOptions.map((gradeOption) => (
                <option key={gradeOption} value={gradeOption}>
                  {gradeOption}
                </option>
              ))}
            </select>
          </label>
        </div>
      ))}
    </div>
  );
}
