import { getLocalizedTopicName } from "@/lib/exam-generation/catalog";
import { getTranslator, type AppLang } from "@/i18n";
import { QuestionPreviewCard } from "@/components/exam-generation/steps/QuestionPreviewCard";
import type { ExamRecord, TopicRecord } from "@/lib/exam-generation/graphql";

const DURATION_LABEL_KEYS = {
  SHORT: "ExamGeneration.duration.SHORT",
  MEDIUM: "ExamGeneration.duration.MEDIUM",
  LONG: "ExamGeneration.duration.LONG",
} as const;

interface ReviewDraftStepProps {
  lang: AppLang;
  draftExam: ExamRecord;
  selectedTopics: readonly TopicRecord[];
  studentName: string;
  studentGrade: number;
  onCancel: () => void;
  onContinue: () => void;
  onReconfigure: () => void;
}

export function ReviewDraftStep({
  draftExam,
  lang,
  onCancel,
  onContinue,
  onReconfigure,
  selectedTopics,
  studentGrade,
  studentName,
}: ReviewDraftStepProps) {
  const t = getTranslator(lang);
  const previewQuestions = draftExam.draftQuestions.slice(0, 3);
  const remainingQuestionCount = Math.max(
    draftExam.draftQuestions.length - previewQuestions.length,
    0,
  );

  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-5">
      <div className="grid gap-4 rounded-[28px] border border-stone-200 bg-stone-50/80 p-4 lg:grid-cols-[minmax(0,1fr)_minmax(260px,0.6fr)]">
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-white px-3 py-1.5 font-body text-xs font-semibold uppercase tracking-[0.16em] text-slate-600">
              {studentName}
            </span>
            <span className="rounded-full bg-white px-3 py-1.5 font-body text-xs font-semibold uppercase tracking-[0.16em] text-slate-600">
              {t("ExamGeneration.studentGrade", { grade: studentGrade })}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {selectedTopics.map((topic) => (
              <span
                key={topic.topicId}
                className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1.5 font-body text-xs font-semibold text-teal-700"
              >
                {getLocalizedTopicName(topic, lang)}
              </span>
            ))}
          </div>
        </div>

        <div className="grid gap-3 rounded-[24px] border border-stone-200 bg-white p-4 shadow-sm">
          <div>
            <p className="font-body text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              {t("ExamGeneration.steps.review.configurationLabel")}
            </p>
            <p className="mt-2 font-heading text-xl font-semibold tracking-tight text-slate-900">
              {draftExam.config.examType}
            </p>
          </div>
          <p className="font-body text-sm leading-6 text-slate-600">
            {t("ExamGeneration.steps.review.questionCount", {
              count: draftExam.draftQuestions.length,
            })}
          </p>
          <p className="font-body text-sm leading-6 text-slate-600">
            {t(DURATION_LABEL_KEYS[draftExam.config.duration])}
          </p>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto pr-1">
        <div className="grid gap-4 lg:grid-cols-2">
          {previewQuestions.map((question) => (
            <QuestionPreviewCard
              key={question.questionId}
              lang={lang}
              question={question}
            />
          ))}
        </div>
      </div>

      <div className="space-y-3 pt-2">
        {remainingQuestionCount > 0 ? (
          <p className="font-body text-sm text-slate-500">
            {t("ExamGeneration.steps.review.moreQuestions", {
              count: remainingQuestionCount,
            })}
          </p>
        ) : null}
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onCancel}
              className="min-h-[44px] rounded-full border border-stone-200 bg-white px-6 py-3 font-body text-sm font-semibold text-slate-700 transition hover:border-red-200 hover:text-red-700"
            >
              {t("ExamGeneration.steps.review.cancel")}
            </button>
            <button
              type="button"
              onClick={onReconfigure}
              className="min-h-[44px] rounded-full border border-stone-200 bg-white px-6 py-3 font-body text-sm font-semibold text-slate-700 transition hover:border-teal-200 hover:text-teal-700"
            >
              {t("ExamGeneration.common.reconfigure")}
            </button>
          </div>
          <button
            type="button"
            onClick={onContinue}
            className="min-h-[44px] rounded-full bg-teal-700 px-6 py-3 font-body text-sm font-semibold text-white shadow-card-lg transition hover:bg-teal-800"
          >
            {t("ExamGeneration.steps.review.continue")}
          </button>
        </div>
      </div>
    </div>
  );
}
