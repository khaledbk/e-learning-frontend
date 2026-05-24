import {
  getQuestionOptions,
  getQuestionText,
} from "@/lib/exam-generation/catalog";
import { getTranslator, type AppLang } from "@/i18n";
import type { ExamQuestionRecord } from "@/lib/exam-generation/graphql";

interface QuestionPreviewCardProps {
  lang: AppLang;
  question: ExamQuestionRecord;
}

export function QuestionPreviewCard({
  lang,
  question,
}: QuestionPreviewCardProps) {
  const t = getTranslator(lang);
  const localizedText = getQuestionText(
    question.question.textFr,
    question.question.textEn,
    lang,
  );
  const localizedOptions = getQuestionOptions(
    question.question.optionsFr,
    question.question.optionsEn,
    lang,
  );

  return (
    <article className="grid gap-4 rounded-[24px] border border-stone-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <span className="font-body text-[11px] font-semibold uppercase tracking-[0.18em] text-teal-700">
          {t("ExamGeneration.steps.review.questionLabel", {
            count: question.orderInExam,
          })}
        </span>
        <span className="font-body text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
          {question.question.type}
        </span>
      </div>

      <p className="font-body text-sm leading-6 text-slate-800 sm:text-base">
        {localizedText}
      </p>

      <ol className="grid gap-2">
        {localizedOptions.map((option, index) => {
          const isCorrectAnswer =
            index === question.question.correctAnswerIndex;

          return (
            <li
              key={`${question.questionId}-${option}`}
              className={`rounded-[18px] border px-3 py-2 font-body text-sm leading-6 ${
                isCorrectAnswer
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-stone-200 bg-stone-50 text-slate-700"
              }`}
            >
              <span className="mr-2 font-semibold text-slate-500">
                {String.fromCharCode(65 + index)}.
              </span>
              {option}
            </li>
          );
        })}
      </ol>
    </article>
  );
}
