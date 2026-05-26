import { DifficultyLevel, Duration, ExamType } from "@e-learning/types";
import { getTranslator, type AppLang } from "@/i18n";

const DIFFICULTY_OPTIONS = [
  DifficultyLevel.EASY,
  DifficultyLevel.MEDIUM,
  DifficultyLevel.HARD,
] as const;

const DIFFICULTY_LABEL_KEYS = {
  [DifficultyLevel.EASY]: "ExamGeneration.difficulty.EASY",
  [DifficultyLevel.MEDIUM]: "ExamGeneration.difficulty.MEDIUM",
  [DifficultyLevel.HARD]: "ExamGeneration.difficulty.HARD",
} as const;

const DIFFICULTY_HELP_KEYS = {
  [DifficultyLevel.EASY]: "ExamGeneration.difficultyHelp.EASY",
  [DifficultyLevel.MEDIUM]: "ExamGeneration.difficultyHelp.MEDIUM",
  [DifficultyLevel.HARD]: "ExamGeneration.difficultyHelp.HARD",
} as const;

const EXAM_DURATION_OPTIONS = [Duration.SHORT, Duration.LONG] as const;
const TEST_DURATION_OPTIONS = [Duration.SHORT] as const;

const DURATION_LABEL_KEYS = {
  [Duration.SHORT]: "ExamGeneration.duration.SHORT",
  [Duration.LONG]: "ExamGeneration.duration.LONG",
} as const;

const DURATION_HELP_KEYS = {
  [Duration.SHORT]: "ExamGeneration.durationHelp.SHORT",
  [Duration.LONG]: "ExamGeneration.durationHelp.LONG",
} as const;

interface ConfigureStepProps {
  lang: AppLang;
  examType?: ExamType;
  difficulty?: DifficultyLevel;
  duration?: Duration;
  canGenerate: boolean;
  hasDraft: boolean;
  isGenerating: boolean;
  onBack: () => void;
  onGenerate: () => void;
  onSetDifficulty: (difficulty: DifficultyLevel) => void;
  onSetDuration: (duration: Duration) => void;
}

export function ConfigureStep({
  canGenerate,
  difficulty,
  duration,
  examType,
  hasDraft,
  isGenerating,
  lang,
  onBack,
  onGenerate,
  onSetDifficulty,
  onSetDuration,
}: ConfigureStepProps) {
  const t = getTranslator(lang);
  const durationOptions =
    examType === ExamType.TEST ? TEST_DURATION_OPTIONS : EXAM_DURATION_OPTIONS;

  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-5">
      <div className="rounded-[28px] border border-stone-200 bg-white/90 p-4 shadow-card-md">
        <div className="space-y-3">
          <p className="font-body text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
            {t("ExamGeneration.steps.configure.summaryEyebrow")}
          </p>
          <p className="font-heading text-2xl font-semibold tracking-tight text-slate-900">
            {t(
              examType === ExamType.TEST
                ? "ExamGeneration.steps.type.testLabel"
                : "ExamGeneration.steps.type.examLabel",
            )}
          </p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="grid gap-3 rounded-[28px] border border-stone-200 bg-stone-50/80 p-4">
          <p className="font-body text-sm font-semibold text-slate-700">
            {t("ExamGeneration.steps.configure.difficultyLabel")}
          </p>
          <div className="grid gap-2">
            {DIFFICULTY_OPTIONS.map((option) => {
              const isSelected = difficulty === option;

              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => onSetDifficulty(option)}
                  aria-pressed={isSelected}
                  className={`flex min-h-[52px] items-center justify-between rounded-[20px] border px-4 py-3 transition ${
                    isSelected
                      ? "border-teal-300 bg-teal-50 text-teal-900"
                      : "border-stone-200 bg-white text-slate-700 hover:border-teal-200"
                  }`}
                >
                  <span className="font-body text-sm font-semibold">
                    {t(DIFFICULTY_LABEL_KEYS[option])}
                  </span>
                  <span className="font-body text-xs uppercase tracking-[0.16em] text-slate-500">
                    {t(DIFFICULTY_HELP_KEYS[option])}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-3 rounded-[28px] border border-stone-200 bg-stone-50/80 p-4">
          <p className="font-body text-sm font-semibold text-slate-700">
            {t("ExamGeneration.steps.configure.durationLabel")}
          </p>
          <div
            className={`grid gap-2 ${
              durationOptions.length > 1 ? "sm:grid-cols-2" : ""
            }`}
          >
            {durationOptions.map((option) => {
              const isSelected = duration === option;

              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => onSetDuration(option)}
                  aria-pressed={isSelected}
                  className={`grid min-h-[90px] gap-1 rounded-[22px] border px-4 py-3 text-left transition ${
                    isSelected
                      ? "border-teal-300 bg-teal-50 text-teal-900"
                      : "border-stone-200 bg-white text-slate-700 hover:border-teal-200"
                  }`}
                >
                  <span className="font-body text-sm font-semibold uppercase tracking-[0.18em]">
                    {t(DURATION_LABEL_KEYS[option])}
                  </span>
                  <span className="font-body text-sm leading-6 text-slate-600">
                    {t(DURATION_HELP_KEYS[option])}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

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
          onClick={onGenerate}
          disabled={!canGenerate || isGenerating}
          className="min-h-[44px] rounded-full bg-teal-700 px-6 py-3 font-body text-sm font-semibold text-white shadow-card-lg transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isGenerating
            ? t("ExamGeneration.common.loading")
            : hasDraft
              ? t("ExamGeneration.common.regenerate")
              : t("ExamGeneration.common.generateDraft")}
        </button>
      </div>
    </div>
  );
}
