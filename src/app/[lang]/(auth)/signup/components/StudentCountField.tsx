"use client";

import type { AppLang } from "@/lib/locales";
import { authCopy } from "@/lib/locales";

interface StudentCountFieldProps {
  lang: AppLang;
  value: number;
  onChange: (value: number) => void;
}

export default function StudentCountField({
  lang,
  value,
  onChange
}: StudentCountFieldProps) {
  return (
    <label className="flex flex-col gap-2 font-body text-sm font-semibold text-slate-700">
      {authCopy[lang].numberOfStudents}
      <input
        type="number"
        min={0}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-12 rounded-2xl border border-slate-200 bg-white px-4 text-base font-medium text-slate-900 shadow-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
      />
    </label>
  );
}
