import type { ParentSession } from "@e-learning/types";
import { getTranslator, type AppLang } from "@/i18n";

interface SelectStudentStepProps {
  lang: AppLang;
  students: ParentSession["students"];
  selectedStudentId?: string;
  onSelect: (studentId: string) => void;
  onNext: () => void;
}

export function SelectStudentStep({
  lang,
  students,
  selectedStudentId,
  onSelect,
  onNext,
}: SelectStudentStepProps) {
  const t = getTranslator(lang);

  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-5">
      <div className="grid flex-1 content-start gap-3 md:grid-cols-2 xl:grid-cols-3">
        {students.map((student) => {
          const isSelected = student.studentId === selectedStudentId;

          return (
            <button
              key={student.studentId}
              type="button"
              onClick={() => onSelect(student.studentId)}
              aria-pressed={isSelected}
              className={`flex min-h-[88px] flex-col items-start justify-between rounded-[26px] border px-5 py-4 text-left transition ${
                isSelected
                  ? "border-teal-300 bg-teal-50 text-teal-900 shadow-card-md"
                  : "border-stone-200 bg-white text-slate-700 hover:border-teal-200 hover:bg-teal-50/40"
              }`}
            >
              <span className="font-heading text-xl font-semibold tracking-tight">
                {student.name}
              </span>
              <span className="font-body text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                {t("ExamGeneration.studentGrade", { grade: student.grade })}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="button"
          onClick={onNext}
          className="min-h-[44px] rounded-full bg-teal-700 px-6 py-3 font-body text-sm font-semibold text-white shadow-card-lg transition hover:bg-teal-800"
        >
          {t("ExamGeneration.common.next")}
        </button>
      </div>
    </div>
  );
}
