"use client";

import { ExamStatus, ExamType, type ParentSession } from "@e-learning/types";
import { useEffect, useMemo, useState } from "react";
import { downloadAssessmentBundle } from "@/lib/exam-generation/download";
import { getTranslator, type AppLang } from "@/i18n";
import type { ExamRecord } from "@/lib/exam-generation/graphql";
import type { AssessmentToastState } from "@/components/exam-generation/contracts";
import { useExamsByParent } from "@/components/exam-generation/hooks/useExamsByParent";

interface AssessmentArchiveListProps {
  lang: AppLang;
  onCreateAssessment: () => void;
  onToast?: (toast: AssessmentToastState) => void;
  refreshToken?: number;
  session: ParentSession;
}

const STATUS_LABEL_KEYS = {
  [ExamStatus.DRAFT]: "ExamGeneration.status.DRAFT",
  [ExamStatus.CONFIRMED]: "ExamGeneration.status.CONFIRMED",
  [ExamStatus.MOCK_DOWNLOADED]: "ExamGeneration.status.MOCK_DOWNLOADED",
  [ExamStatus.FAILED]: "ExamGeneration.status.FAILED",
} as const;

function getStatusLabel(lang: AppLang, status?: ExamStatus): string {
  const t = getTranslator(lang);
  return t(STATUS_LABEL_KEYS[status ?? ExamStatus.DRAFT]);
}

function getTypeLabel(lang: AppLang, exam: ExamRecord): string {
  const t = getTranslator(lang);
  const topicCount = exam.config?.topicSelections?.length ?? 0;

  if (!exam.config) {
    return t("ExamGeneration.archive.assessmentLabel");
  }

  if (exam.config.examType === ExamType.EXAM) {
    return t("ExamGeneration.archive.examLabel", {
      count: topicCount,
    });
  }

  return t("ExamGeneration.archive.testLabel", {
    count: topicCount,
  });
}

function formatDate(lang: AppLang, rawValue: string): string {
  return new Intl.DateTimeFormat(lang === "fr" ? "fr-CA" : "en-CA", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(rawValue));
}

export function AssessmentArchiveList({
  lang,
  onCreateAssessment,
  onToast,
  refreshToken,
  session,
}: AssessmentArchiveListProps) {
  const t = getTranslator(lang);
  const [downloadingExamId, setDownloadingExamId] = useState<string | null>(
    null,
  );
  const { exams, error, hasMore, loadMore, loading, loadingMore, reload } =
    useExamsByParent({
      parentId: session.parent.parentId,
      refreshToken,
    });
  const studentsById = useMemo(
    () =>
      new Map(
        session.students.map((student) => [
          String(student.studentId),
          student.name,
        ]),
      ),
    [session.students],
  );

  useEffect(() => {
    if (!error || !onToast) {
      return;
    }

    onToast({
      actionLabel: t("ExamGeneration.common.retry"),
      message: error,
      onAction: () => {
        void reload();
      },
      tone: "error",
    });
  }, [error, onToast, reload, t]);

  async function handleDownload(exam: ExamRecord) {
    setDownloadingExamId(exam.examId);

    try {
      await downloadAssessmentBundle({
        examId: exam.examId,
        downloadBundleUrl: exam.downloadBundleUrl,
      });

      onToast?.({
        message: t("ExamGeneration.toast.downloadSuccess"),
        tone: "success",
      });
    } catch (downloadError) {
      onToast?.({
        actionLabel: t("ExamGeneration.common.retry"),
        message:
          downloadError instanceof Error
            ? downloadError.message
            : t("ExamGeneration.toast.downloadError"),
        onAction: () => {
          void handleDownload(exam);
        },
        tone: "error",
      });
    } finally {
      setDownloadingExamId(null);
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <div className="space-y-2 border-b border-stone-200/80 pb-4">
        <p className="font-body text-[11px] font-semibold uppercase tracking-[0.24em] text-teal-700">
          {t("ExamGeneration.archive.eyebrow")}
        </p>
        <h2 className="font-heading text-[1.9rem] font-semibold leading-[0.96] tracking-[-0.04em] text-slate-900">
          {t("ExamGeneration.archive.title")}
        </h2>
        <p className="font-body text-sm leading-6 text-slate-600">
          {t("ExamGeneration.archive.description")}
        </p>
      </div>

      {loading && exams.length === 0 ? (
        <div className="grid flex-1 place-items-center">
          <p className="font-body text-sm text-slate-500">
            {t("ExamGeneration.common.loading")}
          </p>
        </div>
      ) : null}

      {!loading && exams.length === 0 ? (
        <div className="grid flex-1 place-items-center py-8 text-center">
          <div className="grid gap-4 rounded-[28px] border border-dashed border-stone-200 bg-stone-50/80 p-6">
            <p className="font-body text-sm leading-6 text-slate-600">
              {t("ExamGeneration.archive.empty")}
            </p>
            <button
              type="button"
              onClick={onCreateAssessment}
              className="min-h-[44px] rounded-full bg-teal-700 px-5 py-3 font-body text-sm font-semibold text-white shadow-card-lg transition hover:bg-teal-800"
            >
              {t("ExamGeneration.archive.createAssessment")}
            </button>
          </div>
        </div>
      ) : null}

      {exams.length > 0 ? (
        <>
          <div className="min-h-0 flex-1 overflow-y-auto py-4 pr-1">
            <div className="grid gap-3">
              {exams.filter(Boolean).map((exam) => {
                const studentName =
                  studentsById.get(exam.studentId) ??
                  t("ExamGeneration.archive.unknownStudent");
                const canDownload =
                  exam.status === ExamStatus.CONFIRMED ||
                  exam.status === ExamStatus.MOCK_DOWNLOADED;

                return (
                  <article
                    key={exam.examId}
                    className="grid gap-4 rounded-[24px] border border-stone-200 bg-white p-4 shadow-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <p className="font-heading text-xl font-semibold tracking-tight text-slate-900">
                          {studentName}
                        </p>
                        <p className="font-body text-sm leading-6 text-slate-600">
                          {getTypeLabel(lang, exam)}
                        </p>
                      </div>
                      <span className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1.5 font-body text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-600">
                        {getStatusLabel(lang, exam.status)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="font-body text-sm text-slate-500">
                        {formatDate(lang, exam.createdAt)}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          void handleDownload(exam);
                        }}
                        disabled={
                          !canDownload || downloadingExamId === exam.examId
                        }
                        className="min-h-[44px] rounded-full border border-teal-200 bg-teal-50 px-4 py-2 font-body text-sm font-semibold text-teal-700 transition hover:border-teal-300 hover:bg-teal-100 disabled:cursor-not-allowed disabled:border-stone-200 disabled:bg-stone-100 disabled:text-slate-400"
                      >
                        {downloadingExamId === exam.examId
                          ? t("ExamGeneration.common.downloading")
                          : t("ExamGeneration.archive.download")}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {hasMore ? (
            <button
              type="button"
              onClick={() => {
                void loadMore();
              }}
              disabled={loadingMore}
              className="mt-3 min-h-[44px] rounded-full border border-stone-200 bg-white px-5 py-3 font-body text-sm font-semibold text-slate-700 transition hover:border-teal-200 hover:text-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loadingMore
                ? t("ExamGeneration.common.loading")
                : t("ExamGeneration.archive.loadMore")}
            </button>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
