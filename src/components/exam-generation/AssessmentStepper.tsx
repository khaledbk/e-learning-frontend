"use client";

import { ExamStatus, type ParentSession } from "@e-learning/types";
import { getTranslator, type AppLang } from "@/i18n";
import type { AssessmentToastState } from "@/components/exam-generation/contracts";
import { useStepperState } from "@/components/exam-generation/hooks/useStepperState";
import { ConfirmStep } from "@/components/exam-generation/steps/ConfirmStep";
import { ConfigureStep } from "@/components/exam-generation/steps/ConfigureStep";
import { ReviewDraftStep } from "@/components/exam-generation/steps/ReviewDraftStep";
import { SelectExamTypeStep } from "@/components/exam-generation/steps/SelectExamTypeStep";
import { SelectStudentStep } from "@/components/exam-generation/steps/SelectStudentStep";

interface AssessmentStepperProps {
  lang: AppLang;
  session: ParentSession;
  onArchiveUpdated?: () => void;
  onToast?: (toast: AssessmentToastState) => void;
}

export function AssessmentStepper({
  lang,
  onArchiveUpdated,
  onToast,
  session,
}: AssessmentStepperProps) {
  const t = getTranslator(lang);
  const {
    actions,
    canGenerate,
    currentStep,
    draftExam,
    examQuarterAvailability,
    hasDownloaded,
    inlineError,
    isConfirming,
    isDownloading,
    isGenerating,
    isQuarterAvailabilityLoading,
    isSubjectCatalogLoading,
    isSubjectLoading,
    selectedStudent,
    selectedTopicsForDraft,
    state,
    stepLabels,
    subjectOptions,
    subjectTopics,
  } = useStepperState({
    lang,
    onArchiveUpdated,
    onToast,
    session,
  });
  const isConfirmed =
    draftExam?.status === ExamStatus.CONFIRMED ||
    draftExam?.status === ExamStatus.MOCK_DOWNLOADED;
  const stepDetails = [
    {
      eyebrow: t("ExamGeneration.steps.student.eyebrow"),
      title: t("ExamGeneration.steps.student.title"),
      description: t("ExamGeneration.steps.student.description"),
    },
    {
      eyebrow: t("ExamGeneration.steps.type.eyebrow"),
      title: t("ExamGeneration.steps.type.title"),
      description: t("ExamGeneration.steps.type.description"),
    },
    {
      eyebrow: t("ExamGeneration.steps.configure.eyebrow"),
      title: t("ExamGeneration.steps.configure.title"),
      description: t("ExamGeneration.steps.configure.description"),
    },
    {
      eyebrow: t("ExamGeneration.steps.review.eyebrow"),
      title: t("ExamGeneration.steps.review.title"),
      description: t("ExamGeneration.steps.review.description"),
    },
    {
      eyebrow: t("ExamGeneration.steps.confirm.eyebrow"),
      title: t("ExamGeneration.steps.confirm.title"),
      description: isConfirmed
        ? t("ExamGeneration.steps.confirm.readyDescription")
        : t("ExamGeneration.steps.confirm.description"),
    },
  ] as const;
  const currentStepDetail = stepDetails[currentStep] ?? stepDetails[0];

  return (
    <div className="grid h-full min-h-0 w-full flex-1 gap-6 lg:grid-cols-[minmax(252px,0.92fr)_minmax(0,3fr)] lg:gap-6">
      <aside className="flex min-h-0 flex-col gap-4 border-b border-stone-200/80 pb-5 lg:border-b-0 lg:border-r lg:border-stone-200/80 lg:gap-3 lg:pb-0 lg:pr-6">
        <div className="space-y-2 lg:space-y-1.5">
          <p className="font-body text-[11px] font-semibold uppercase tracking-[0.24em] text-teal-700">
            {t("ExamGeneration.stepperEyebrow")}
          </p>
          <h1 className="font-heading text-[clamp(1.8rem,2.3vw,2.7rem)] font-semibold leading-[0.97] tracking-[-0.045em] text-slate-900">
            {t("ExamGeneration.title")}
          </h1>
          <p className="font-body text-sm leading-5 text-slate-600 sm:text-base lg:text-[0.95rem]">
            {t("ExamGeneration.subtitle")}
          </p>
        </div>

        <ol className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
          {stepLabels.map((label, index) => {
            const isActive = currentStep === index;
            const isCompleted = index < currentStep;

            return (
              <li
                key={label}
                className={`flex items-center gap-2.5 rounded-[18px] border px-3 py-2.5 transition lg:gap-2 lg:py-2 ${
                  isActive
                    ? "border-teal-200 bg-teal-50"
                    : isCompleted
                      ? "border-emerald-200 bg-emerald-50/70"
                      : "border-stone-200 bg-white"
                }`}
              >
                <span
                  className={`grid h-7 w-7 place-items-center rounded-full font-body text-[0.95rem] font-bold leading-none ${
                    isActive
                      ? "bg-teal-700 text-white"
                      : isCompleted
                        ? "bg-emerald-600 text-white"
                        : "bg-stone-100 text-slate-500"
                  }`}
                >
                  {index + 1}
                </span>
                <span
                  className={`font-body text-sm lg:text-[0.95rem] ${
                    isActive
                      ? "font-bold text-teal-700"
                      : isCompleted
                        ? "font-semibold text-slate-800"
                        : "font-medium text-slate-500"
                  }`}
                >
                  {label}
                </span>
              </li>
            );
          })}
        </ol>

        <div className="grid gap-1.5 rounded-[24px] border border-stone-200 bg-stone-50/80 p-4 lg:mt-auto lg:gap-1 lg:p-3.5">
          <p className="font-body text-[11px] font-semibold uppercase tracking-[0.24em] text-teal-700">
            {currentStepDetail.eyebrow}
          </p>
          <h2 className="font-heading text-[clamp(1.65rem,2vw,2.15rem)] font-semibold leading-[0.98] tracking-[-0.04em] text-slate-900">
            {currentStepDetail.title}
          </h2>
          <p className="font-body text-sm leading-5 text-slate-600 lg:text-[0.94rem]">
            {currentStepDetail.description}
          </p>
        </div>
      </aside>

      <div className="flex min-h-0 w-full flex-1 flex-col overflow-hidden">
        {inlineError ? (
          <p className="mb-4 rounded-[22px] border border-red-200 bg-red-50 px-4 py-3 font-body text-sm text-red-700">
            {inlineError}
          </p>
        ) : null}

        <div className="min-h-0 flex-1 overflow-hidden">
          {currentStep === 0 ? (
            <SelectStudentStep
              lang={lang}
              onNext={actions.goToNext}
              onSelect={actions.selectStudent}
              selectedStudentId={state.studentId}
              students={session.students}
            />
          ) : null}

          {currentStep === 1 ? (
            <SelectExamTypeStep
              examType={state.examType}
              examQuarterAvailability={examQuarterAvailability}
              isQuarterAvailabilityLoading={isQuarterAvailabilityLoading}
              isSubjectCatalogLoading={isSubjectCatalogLoading}
              isSubjectLoading={isSubjectLoading}
              lang={lang}
              onBack={actions.goBack}
              onNext={actions.goToNext}
              onSelectExamType={actions.selectExamType}
              onSelectQuarter={actions.selectQuarter}
              onSelectSubject={actions.selectSubject}
              onSelectTopicId={actions.selectTopicId}
              selectedQuarter={state.selectedQuarter}
              selectedSubject={state.selectedSubject}
              selectedTopicId={state.selectedTopicId}
              subjectOptions={subjectOptions}
              subjectTopics={subjectTopics}
            />
          ) : null}

          {currentStep === 2 ? (
            <ConfigureStep
              canGenerate={canGenerate}
              difficulty={state.difficulty}
              duration={state.duration}
              examType={state.examType}
              hasDraft={Boolean(draftExam)}
              isGenerating={isGenerating}
              lang={lang}
              onBack={actions.goBack}
              onGenerate={actions.regenerateDraft}
              onSetDifficulty={actions.setDifficulty}
              onSetDuration={actions.setDuration}
            />
          ) : null}

          {currentStep === 3 && draftExam && selectedStudent ? (
            <ReviewDraftStep
              draftExam={draftExam}
              lang={lang}
              onCancel={actions.resetFlow}
              onContinue={actions.goToConfirm}
              onReconfigure={actions.goToConfigure}
              selectedTopics={selectedTopicsForDraft}
              studentGrade={selectedStudent.grade}
              studentName={selectedStudent.name}
            />
          ) : null}

          {currentStep === 4 ? (
            <ConfirmStep
              draftExam={draftExam}
              hasDownloaded={hasDownloaded}
              isConfirming={isConfirming}
              isDownloading={isDownloading}
              lang={lang}
              onBack={actions.goBack}
              onConfirm={actions.confirmDraft}
              onDownload={actions.downloadDraft}
              onReset={actions.resetFlow}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
