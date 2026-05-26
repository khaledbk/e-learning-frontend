import { ExamStatus } from "@e-learning/types";
import { getTranslator, type AppLang } from "@/i18n";
import type { ExamRecord } from "@/lib/exam-generation/graphql";

interface ConfirmStepProps {
  lang: AppLang;
  draftExam?: ExamRecord;
  hasDownloaded: boolean;
  isConfirming: boolean;
  isDownloading: boolean;
  onBack: () => void;
  onConfirm: () => void;
  onDownload: () => void;
  onReset: () => void;
}

export function ConfirmStep({
  draftExam,
  hasDownloaded,
  isConfirming,
  isDownloading,
  lang,
  onBack,
  onConfirm,
  onDownload,
  onReset,
}: ConfirmStepProps) {
  const t = getTranslator(lang);
  const isConfirmed =
    draftExam?.status === ExamStatus.CONFIRMED ||
    draftExam?.status === ExamStatus.MOCK_DOWNLOADED;

  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-5">
      <div className="grid gap-4 rounded-[28px] border border-stone-200 bg-white p-5 shadow-card-md">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1.5 font-body text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">
            {draftExam?.status ?? ExamStatus.DRAFT}
          </span>
          {hasDownloaded ? (
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 font-body text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
              {t("ExamGeneration.steps.confirm.downloaded")}
            </span>
          ) : null}
        </div>
        <div className="grid gap-2 font-body text-sm leading-6 text-slate-600">
          <p>
            {isConfirmed
              ? t("ExamGeneration.steps.confirm.readyDescription")
              : t("ExamGeneration.steps.confirm.description")}
          </p>
          <p>{t("ExamGeneration.steps.confirm.summaryLine")}</p>
        </div>
      </div>

      <div className="mt-auto flex flex-col gap-3 sm:flex-row sm:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] rounded-full border border-stone-200 bg-white px-6 py-3 font-body text-sm font-semibold text-slate-700 transition hover:border-teal-200 hover:text-teal-700"
          >
            {t("ExamGeneration.common.back")}
          </button>
          <button
            type="button"
            onClick={onReset}
            className="min-h-[44px] rounded-full border border-stone-200 bg-white px-6 py-3 font-body text-sm font-semibold text-slate-700 transition hover:border-teal-200 hover:text-teal-700"
          >
            {t("ExamGeneration.steps.confirm.createAnother")}
          </button>
        </div>

        {isConfirmed ? (
          <button
            type="button"
            onClick={onDownload}
            disabled={isDownloading}
            className="min-h-[44px] rounded-full bg-teal-700 px-6 py-3 font-body text-sm font-semibold text-white shadow-card-lg transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDownloading
              ? t("ExamGeneration.common.downloading")
              : t("ExamGeneration.steps.confirm.download")}
          </button>
        ) : (
          <button
            type="button"
            onClick={onConfirm}
            disabled={isConfirming}
            className="min-h-[44px] rounded-full bg-teal-700 px-6 py-3 font-body text-sm font-semibold text-white shadow-card-lg transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isConfirming
              ? t("ExamGeneration.common.loading")
              : t("ExamGeneration.steps.confirm.confirm")}
          </button>
        )}
      </div>
    </div>
  );
}
