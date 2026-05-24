import { ExamType } from "@e-learning/types";
import {
  EXAM_QUARTERS,
  normalizeSubjectToKey,
  type ExamQuarter,
} from "@/lib/exam-generation/catalog";
import { getTranslator, type AppLang } from "@/i18n";
import type { TopicRecord } from "@/lib/exam-generation/graphql";

interface SelectExamTypeStepProps {
  lang: AppLang;
  examType?: ExamType;
  selectedQuarter?: ExamQuarter;
  selectedSubject?: string;
  selectedTopicId?: string;
  subjectOptions: readonly string[];
  subjectTopics: readonly TopicRecord[];
  isSubjectLoading: boolean;
  isExamTopicsLoading: boolean;
  onBack: () => void;
  onNext: () => void;
  onSelectExamType: (examType: ExamType) => void;
  onSelectQuarter: (quarter: ExamQuarter) => void;
  onSelectSubject: (subject: string) => void;
  onSelectTopicId: (topicId: string) => void;
}

const QUARTER_LABEL_KEYS = {
  Q1: "ExamGeneration.quarters.Q1",
  Q2: "ExamGeneration.quarters.Q2",
  Q3: "ExamGeneration.quarters.Q3",
  Q4: "ExamGeneration.quarters.Q4",
} as const;

const SUBJECT_LABEL_KEYS = {
  anglais: "ExamGeneration.subjects.anglais",
  arts: "ExamGeneration.subjects.arts",
  education_physique_et_a_la_sante:
    "ExamGeneration.subjects.education_physique_et_a_la_sante",
  francais: "ExamGeneration.subjects.francais",
  geographie_histoire_et_citoyennete:
    "ExamGeneration.subjects.geographie_histoire_et_citoyennete",
  mathematiques: "ExamGeneration.subjects.mathematiques",
  science_et_technologie: "ExamGeneration.subjects.science_et_technologie",
} as const;

function isKnownSubjectKey(
  key: string,
): key is keyof typeof SUBJECT_LABEL_KEYS {
  return key in SUBJECT_LABEL_KEYS;
}

function translateSubject(lang: AppLang, subject: string): string {
  const t = getTranslator(lang);
  const normalizedKey = normalizeSubjectToKey(subject);

  if (!isKnownSubjectKey(normalizedKey)) {
    return subject;
  }

  return t(SUBJECT_LABEL_KEYS[normalizedKey]);
}

export function SelectExamTypeStep({
  lang,
  examType,
  isExamTopicsLoading,
  isSubjectLoading,
  onBack,
  onNext,
  onSelectExamType,
  onSelectQuarter,
  onSelectSubject,
  onSelectTopicId,
  selectedQuarter,
  selectedSubject,
  selectedTopicId,
  subjectOptions,
  subjectTopics,
}: SelectExamTypeStepProps) {
  const t = getTranslator(lang);
  const showEmptyTopicsState =
    Boolean(selectedSubject) && !isSubjectLoading && subjectTopics.length === 0;

  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-4">
      <div className="grid gap-3 lg:grid-cols-2">
        {[ExamType.EXAM, ExamType.TEST].map((option) => {
          const isActive = examType === option;

          return (
            <button
              key={option}
              type="button"
              aria-pressed={isActive}
              aria-label={t(
                option === ExamType.EXAM
                  ? "ExamGeneration.steps.type.examLabel"
                  : "ExamGeneration.steps.type.testLabel",
              )}
              onClick={() => onSelectExamType(option)}
              className={`flex min-h-[108px] flex-col items-start justify-between rounded-[26px] border px-5 py-4 text-left transition ${
                isActive
                  ? "border-teal-300 bg-teal-50 text-teal-900 shadow-card-md"
                  : "border-stone-200 bg-white text-slate-700 hover:border-teal-200 hover:bg-teal-50/40"
              }`}
            >
              <span className="font-heading text-xl font-semibold tracking-tight">
                {t(
                  option === ExamType.EXAM
                    ? "ExamGeneration.steps.type.examLabel"
                    : "ExamGeneration.steps.type.testLabel",
                )}
              </span>
              <span className="font-body text-sm leading-6 text-slate-600">
                {t(
                  option === ExamType.EXAM
                    ? "ExamGeneration.steps.type.examDescription"
                    : "ExamGeneration.steps.type.testDescription",
                )}
              </span>
            </button>
          );
        })}
      </div>

      {examType === ExamType.EXAM ? (
        <div className="grid gap-3 rounded-[28px] border border-stone-200 bg-stone-50/80 p-4">
          <div className="flex items-center justify-between gap-4">
            <p className="font-body text-sm font-semibold text-slate-700">
              {t("ExamGeneration.steps.type.quarterLabel")}
            </p>
            <span className="font-body text-xs uppercase tracking-[0.18em] text-slate-500">
              {isExamTopicsLoading
                ? t("ExamGeneration.common.loading")
                : t("ExamGeneration.steps.type.coreSubjects")}
            </span>
          </div>
          <div className="grid gap-2 sm:grid-cols-4">
            {EXAM_QUARTERS.map((quarter) => {
              const isSelected = selectedQuarter === quarter;

              return (
                <button
                  key={quarter}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelectQuarter(quarter)}
                  className={`min-h-[44px] rounded-full border px-4 py-2 font-body text-sm font-semibold transition ${
                    isSelected
                      ? "border-teal-300 bg-teal-700 text-white"
                      : "border-stone-200 bg-white text-slate-700 hover:border-teal-200 hover:text-teal-700"
                  }`}
                >
                  {t(QUARTER_LABEL_KEYS[quarter])}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {examType === ExamType.TEST ? (
        <div className="grid gap-4 rounded-[28px] border border-stone-200 bg-stone-50/80 p-4 lg:grid-cols-2">
          <label className="grid gap-2 font-body text-sm font-semibold text-slate-700">
            {t("ExamGeneration.steps.type.subjectLabel")}
            <select
              aria-label={t("ExamGeneration.steps.type.subjectLabel")}
              value={selectedSubject ?? ""}
              onChange={(event) => onSelectSubject(event.target.value)}
              className="min-h-[44px] rounded-[18px] border border-stone-200 bg-white px-4 text-[15px] font-medium text-slate-900 shadow-sm outline-none transition focus:border-teal-700 focus:ring-4 focus:ring-teal-100"
            >
              <option value="">
                {t("ExamGeneration.steps.type.subjectPlaceholder")}
              </option>
              {subjectOptions.map((subject) => (
                <option key={subject} value={subject}>
                  {translateSubject(lang, subject)}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-2 font-body text-sm font-semibold text-slate-700">
            {t("ExamGeneration.steps.type.lessonLabel")}
            <select
              aria-label={t("ExamGeneration.steps.type.lessonLabel")}
              value={selectedTopicId ?? ""}
              onChange={(event) => onSelectTopicId(event.target.value)}
              disabled={!selectedSubject || isSubjectLoading}
              className="min-h-[44px] rounded-[18px] border border-stone-200 bg-white px-4 text-[15px] font-medium text-slate-900 shadow-sm outline-none transition focus:border-teal-700 focus:ring-4 focus:ring-teal-100 disabled:cursor-not-allowed disabled:bg-stone-100"
            >
              <option value="">
                {isSubjectLoading
                  ? t("ExamGeneration.common.loading")
                  : t("ExamGeneration.steps.type.lessonPlaceholder")}
              </option>
              {subjectTopics.map((topic) => (
                <option key={topic.topicId} value={topic.topicId}>
                  {lang === "fr" ? topic.nameFr : topic.nameEn}
                </option>
              ))}
            </select>
          </label>

          {showEmptyTopicsState ? (
            <p className="rounded-[20px] border border-amber-200 bg-amber-50 px-4 py-3 font-body text-sm text-amber-700 lg:col-span-2">
              {t("ExamGeneration.validation.noTopicsAvailable")}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="mt-auto flex flex-col gap-3 pt-2 sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] rounded-full border border-stone-200 bg-white px-6 py-3 font-body text-sm font-semibold text-slate-700 transition hover:border-teal-200 hover:text-teal-700"
        >
          {t("ExamGeneration.common.back")}
        </button>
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
