"use client";

import { getTranslator, type AppLang } from "@/i18n";

interface StudentCountFieldProps {
  lang: AppLang;
  value: number;
  onChange: (value: number) => void;
}

export default function StudentCountField({
  lang,
  value,
  onChange,
}: StudentCountFieldProps) {
  const t = getTranslator(lang);

  return (
    <label className="grid min-w-0 gap-2 rounded-[22px] border border-stone-200 bg-stone-50/80 p-3 font-body text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
      {t("SignupForm.numberOfStudents")}
      <input
        type="number"
        min={0}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-[42px] w-full rounded-[18px] border border-stone-200 bg-white px-4 text-[15px] font-medium text-slate-900 shadow-sm outline-none transition focus:border-teal-700 focus:ring-4 focus:ring-teal-100"
      />
    </label>
  );
}
