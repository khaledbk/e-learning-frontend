"use client";

import type { StudentSignupInput } from "@e-learning/types";
import type { AppLang } from "@/lib/locales";
import { authCopy } from "@/lib/locales";

interface StudentEntryListProps {
  lang: AppLang;
  students: StudentSignupInput[];
  onChange: (index: number, field: keyof StudentSignupInput, value: string) => void;
}

export default function StudentEntryList({
  lang,
  students,
  onChange
}: StudentEntryListProps) {
  if (students.length === 0) {
    return null;
  }

  return (
    <div className="grid gap-4">
      {students.map((student, index) => (
        <div
          key={`student-${index + 1}`}
          className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2"
        >
          <label className="flex flex-col gap-2 font-body text-sm font-semibold text-slate-700">
            {authCopy[lang].studentName} {index + 1}
            <input
              type="text"
              value={student.name}
              onChange={(event) => onChange(index, "name", event.target.value)}
              className="h-12 rounded-2xl border border-slate-200 bg-white px-4 text-base font-medium text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
            />
          </label>

          <label className="flex flex-col gap-2 font-body text-sm font-semibold text-slate-700">
            {authCopy[lang].ageGrade}
            <input
              type="number"
              min={1}
              max={12}
              value={student.ageGrade}
              onChange={(event) =>
                onChange(index, "ageGrade", event.target.value)
              }
              className="h-12 rounded-2xl border border-slate-200 bg-white px-4 text-base font-medium text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
            />
          </label>
        </div>
      ))}
    </div>
  );
}
