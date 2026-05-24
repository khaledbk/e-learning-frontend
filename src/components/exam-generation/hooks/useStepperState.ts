"use client";

import {
  DifficultyLevel,
  Duration,
  ExamStatus,
  ExamType,
  type ParentSession,
} from "@e-learning/types";
import { startTransition, useMemo, useState } from "react";
import { useApolloClient } from "@apollo/client/react";
import { getTranslator, type AppLang } from "@/i18n";
import {
  EXAM_SUBJECTS,
  TEST_SUBJECTS,
  buildTopicSelections,
  getQuarterTopics,
  type ExamQuarter,
} from "@/lib/exam-generation/catalog";
import { downloadMockPdf } from "@/lib/exam-generation/download";
import {
  CONFIRM_EXAM_MUTATION,
  GENERATE_EXAM_DRAFT_MUTATION,
  GET_TOPICS_BY_GRADE_AND_SUBJECT_QUERY,
  RECONFIGURE_AND_REGENERATE_MUTATION,
  type ConfirmExamMutationData,
  type ConfirmExamMutationVariables,
  type ExamRecord,
  type GenerateExamDraftMutationData,
  type GenerateExamDraftMutationVariables,
  type GetTopicsByGradeAndSubjectQueryData,
  type GetTopicsByGradeAndSubjectQueryVariables,
  type ReconfigureAndRegenerateMutationData,
  type ReconfigureAndRegenerateMutationVariables,
  type TopicRecord,
  type TopicSelectionInput,
} from "@/lib/exam-generation/graphql";
import { createIdempotencyKey } from "@/lib/exam-generation/idempotency";
import type { AssessmentToastState } from "@/components/exam-generation/contracts";

interface DraftBlueprint {
  selectedTopics: TopicRecord[];
  topicSelections: TopicSelectionInput[];
  fingerprint: string;
}

interface StepperState {
  currentStep: number;
  studentId?: string;
  examType?: ExamType;
  selectedQuarter?: ExamQuarter;
  selectedSubject?: string;
  selectedTopicId?: string;
  difficulty?: DifficultyLevel;
  duration?: Duration;
  subjectTopics: TopicRecord[];
  examTopicPool: TopicRecord[];
  draftExam?: ExamRecord;
  selectedTopicsForDraft: TopicRecord[];
  submittedFingerprint?: string;
  inlineError?: string;
  isSubjectLoading: boolean;
  isExamTopicsLoading: boolean;
  isGenerating: boolean;
  isConfirming: boolean;
  isDownloading: boolean;
  hasDownloaded: boolean;
}

interface UseStepperStateOptions {
  lang: AppLang;
  session: ParentSession;
  onArchiveUpdated?: () => void;
  onToast?: (toast: AssessmentToastState) => void;
}

const STEP_COUNT = 5;

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

function createFingerprint(input: {
  studentId: string;
  examType: ExamType;
  selectedQuarter?: ExamQuarter;
  selectedSubject?: string;
  selectedTopicId?: string;
  difficulty: DifficultyLevel;
  duration: Duration;
  topicSelections: TopicSelectionInput[];
}): string {
  return JSON.stringify({
    duration: input.duration,
    difficulty: input.difficulty,
    examType: input.examType,
    selectedQuarter: input.selectedQuarter,
    selectedSubject: input.selectedSubject,
    selectedTopicId: input.selectedTopicId,
    studentId: input.studentId,
    topicSelections: [...input.topicSelections]
      .sort((left, right) => left.topicId.localeCompare(right.topicId))
      .map((selection) => ({
        difficulty: selection.difficulty,
        numQuestions: selection.numQuestions,
        topicId: selection.topicId,
      })),
  });
}

export function useStepperState({
  lang,
  session,
  onArchiveUpdated,
  onToast,
}: UseStepperStateOptions) {
  const client = useApolloClient();
  const t = getTranslator(lang);
  const [subjectTopicCache, setSubjectTopicCache] = useState<
    Record<string, TopicRecord[]>
  >({});
  const [examTopicPoolCache, setExamTopicPoolCache] = useState<
    Record<string, TopicRecord[]>
  >({});
  const [state, setState] = useState<StepperState>({
    currentStep: 0,
    difficulty: DifficultyLevel.MEDIUM,
    duration: Duration.SHORT,
    subjectTopics: [],
    examTopicPool: [],
    selectedTopicsForDraft: [],
    isSubjectLoading: false,
    isExamTopicsLoading: false,
    isGenerating: false,
    isConfirming: false,
    isDownloading: false,
    hasDownloaded: false,
  });

  const students = session.students;
  const selectedStudent = useMemo(
    () => students.find((student) => student.studentId === state.studentId),
    [state.studentId, students],
  );
  const stepLabels = useMemo(
    () => [
      t("ExamGeneration.steps.student.shortTitle"),
      t("ExamGeneration.steps.type.shortTitle"),
      t("ExamGeneration.steps.configure.shortTitle"),
      t("ExamGeneration.steps.review.shortTitle"),
      t("ExamGeneration.steps.confirm.shortTitle"),
    ],
    [t],
  );

  function resetDraftState() {
    setState((current) => ({
      ...current,
      draftExam: undefined,
      hasDownloaded: false,
      selectedTopicsForDraft: [],
      submittedFingerprint: undefined,
    }));
  }

  function markDraftDirty() {
    setState((current) => ({
      ...current,
      hasDownloaded: false,
      inlineError: undefined,
    }));
  }

  function setInlineError(message?: string) {
    setState((current) => ({
      ...current,
      inlineError: message,
    }));
  }

  async function getTopicsForSubject(subject: string): Promise<TopicRecord[]> {
    if (!selectedStudent) {
      return [];
    }

    const cacheKey = `${selectedStudent.grade}:${session.parent.region}:${subject}`;
    const cachedTopics = subjectTopicCache[cacheKey];

    if (cachedTopics) {
      startTransition(() => {
        setState((current) => ({
          ...current,
          subjectTopics: cachedTopics,
          isSubjectLoading: false,
        }));
      });

      return cachedTopics;
    }

    setState((current) => ({
      ...current,
      inlineError: undefined,
      isSubjectLoading: true,
      subjectTopics: [],
    }));

    try {
      const { data } = await client.query<
        GetTopicsByGradeAndSubjectQueryData,
        GetTopicsByGradeAndSubjectQueryVariables
      >({
        query: GET_TOPICS_BY_GRADE_AND_SUBJECT_QUERY,
        variables: {
          grade: selectedStudent.grade,
          region: session.parent.region,
          subject,
        },
        fetchPolicy: "network-only",
      });
      const nextTopics = data?.getTopicsByGradeAndSubject ?? [];

      startTransition(() => {
        setSubjectTopicCache((currentCache) => ({
          ...currentCache,
          [cacheKey]: nextTopics,
        }));
        setState((current) => ({
          ...current,
          isSubjectLoading: false,
          subjectTopics: nextTopics,
        }));
      });

      return nextTopics;
    } catch (error) {
      startTransition(() => {
        setState((current) => ({
          ...current,
          inlineError: getErrorMessage(
            error,
            t("ExamGeneration.validation.topicLoadFailed"),
          ),
          isSubjectLoading: false,
          subjectTopics: [],
        }));
      });

      return [];
    }
  }

  async function ensureExamTopicPool(): Promise<TopicRecord[]> {
    if (!selectedStudent) {
      return [];
    }

    const cacheKey = `${selectedStudent.grade}:${session.parent.region}:exam`;
    const cachedTopics = examTopicPoolCache[cacheKey];

    if (cachedTopics) {
      startTransition(() => {
        setState((current) => ({
          ...current,
          examTopicPool: cachedTopics,
          isExamTopicsLoading: false,
        }));
      });

      return cachedTopics;
    }

    setState((current) => ({
      ...current,
      inlineError: undefined,
      isExamTopicsLoading: true,
      examTopicPool: [],
    }));

    try {
      const topicGroups = await Promise.all(
        EXAM_SUBJECTS.map(async (subject) => {
          try {
            const { data } = await client.query<
              GetTopicsByGradeAndSubjectQueryData,
              GetTopicsByGradeAndSubjectQueryVariables
            >({
              query: GET_TOPICS_BY_GRADE_AND_SUBJECT_QUERY,
              variables: {
                grade: selectedStudent.grade,
                region: session.parent.region,
                subject,
              },
              fetchPolicy: "network-only",
            });

            return data?.getTopicsByGradeAndSubject ?? [];
          } catch {
            return [];
          }
        }),
      );

      const mergedTopics = topicGroups
        .flat()
        .reduce<TopicRecord[]>((uniqueTopics, nextTopic) => {
          if (
            uniqueTopics.some(
              (currentTopic) => currentTopic.topicId === nextTopic.topicId,
            )
          ) {
            return uniqueTopics;
          }

          return [...uniqueTopics, nextTopic];
        }, [])
        .sort((left, right) => left.nameFr.localeCompare(right.nameFr, "fr"));

      startTransition(() => {
        setExamTopicPoolCache((currentCache) => ({
          ...currentCache,
          [cacheKey]: mergedTopics,
        }));
        setState((current) => ({
          ...current,
          examTopicPool: mergedTopics,
          isExamTopicsLoading: false,
        }));
      });

      return mergedTopics;
    } catch (error) {
      startTransition(() => {
        setState((current) => ({
          ...current,
          inlineError: getErrorMessage(
            error,
            t("ExamGeneration.validation.examTopicsFailed"),
          ),
          examTopicPool: [],
          isExamTopicsLoading: false,
        }));
      });

      return [];
    }
  }

  async function buildDraftBlueprint(): Promise<DraftBlueprint | null> {
    if (!selectedStudent) {
      setInlineError(t("ExamGeneration.validation.studentRequired"));
      return null;
    }

    if (!state.examType) {
      setInlineError(t("ExamGeneration.validation.examTypeRequired"));
      return null;
    }

    if (!state.difficulty || !state.duration) {
      setInlineError(t("ExamGeneration.validation.configurationRequired"));
      return null;
    }

    let selectedTopics: TopicRecord[] = [];

    if (state.examType === ExamType.EXAM) {
      if (!state.selectedQuarter) {
        setInlineError(t("ExamGeneration.validation.quarterRequired"));
        return null;
      }

      const topicPool = await ensureExamTopicPool();
      selectedTopics = getQuarterTopics(
        topicPool,
        state.selectedQuarter,
        state.duration === Duration.LONG ? 4 : 3,
      );
    }

    if (state.examType === ExamType.TEST) {
      if (!state.selectedSubject) {
        setInlineError(t("ExamGeneration.validation.subjectRequired"));
        return null;
      }

      if (!state.selectedTopicId) {
        setInlineError(t("ExamGeneration.validation.topicRequired"));
        return null;
      }

      const topics =
        state.subjectTopics.length > 0
          ? state.subjectTopics
          : await getTopicsForSubject(state.selectedSubject);

      selectedTopics = topics.filter(
        (topic) => topic.topicId === state.selectedTopicId,
      );
    }

    if (selectedTopics.length === 0) {
      setInlineError(t("ExamGeneration.validation.noTopicsAvailable"));
      return null;
    }

    const topicSelections = buildTopicSelections(
      selectedTopics,
      state.difficulty,
      state.duration,
    );
    const fingerprint = createFingerprint({
      difficulty: state.difficulty,
      duration: state.duration,
      examType: state.examType,
      selectedQuarter: state.selectedQuarter,
      selectedSubject: state.selectedSubject,
      selectedTopicId: state.selectedTopicId,
      studentId: selectedStudent.studentId,
      topicSelections,
    });

    return {
      fingerprint,
      selectedTopics,
      topicSelections,
    };
  }

  async function generateDraft() {
    const blueprint = await buildDraftBlueprint();

    if (!blueprint || !selectedStudent || !state.examType || !state.duration) {
      return;
    }

    if (
      state.draftExam &&
      state.submittedFingerprint === blueprint.fingerprint
    ) {
      setState((current) => ({
        ...current,
        currentStep: 3,
        inlineError: undefined,
      }));
      return;
    }

    setState((current) => ({
      ...current,
      inlineError: undefined,
      isGenerating: true,
    }));

    try {
      const nextIdempotencyKey = await createIdempotencyKey(
        state.draftExam
          ? `reconfigure:${state.draftExam.examId}:${blueprint.fingerprint}`
          : `generate:${session.parent.parentId}:${blueprint.fingerprint}`,
      );

      if (state.draftExam) {
        const { data } = await client.mutate<
          ReconfigureAndRegenerateMutationData,
          ReconfigureAndRegenerateMutationVariables
        >({
          mutation: RECONFIGURE_AND_REGENERATE_MUTATION,
          variables: {
            input: {
              config: {
                duration: state.duration,
                examType: state.examType,
                topicSelections: blueprint.topicSelections,
              },
              examId: state.draftExam.examId,
              idempotencyKey: nextIdempotencyKey,
            },
          },
        });

        if (!data?.reconfigureAndRegenerate.exam) {
          throw new Error(t("ExamGeneration.validation.generateFailed"));
        }

        startTransition(() => {
          setState((current) => ({
            ...current,
            currentStep: 3,
            draftExam: data.reconfigureAndRegenerate.exam,
            inlineError: undefined,
            isGenerating: false,
            selectedTopicsForDraft: blueprint.selectedTopics,
            submittedFingerprint: blueprint.fingerprint,
          }));
        });

        return;
      }

      const { data } = await client.mutate<
        GenerateExamDraftMutationData,
        GenerateExamDraftMutationVariables
      >({
        mutation: GENERATE_EXAM_DRAFT_MUTATION,
        variables: {
          input: {
            config: {
              duration: state.duration,
              examType: state.examType,
              topicSelections: blueprint.topicSelections,
            },
            idempotencyKey: nextIdempotencyKey,
            studentId: selectedStudent.studentId,
          },
        },
      });

      if (!data?.generateExamDraft.exam) {
        throw new Error(t("ExamGeneration.validation.generateFailed"));
      }

      startTransition(() => {
        setState((current) => ({
          ...current,
          currentStep: 3,
          draftExam: data.generateExamDraft.exam,
          inlineError: undefined,
          isGenerating: false,
          selectedTopicsForDraft: blueprint.selectedTopics,
          submittedFingerprint: blueprint.fingerprint,
        }));
      });
    } catch (error) {
      startTransition(() => {
        setState((current) => ({
          ...current,
          inlineError: getErrorMessage(
            error,
            t("ExamGeneration.validation.generateFailed"),
          ),
          isGenerating: false,
        }));
      });
    }
  }

  async function confirmDraft() {
    if (!state.draftExam) {
      setInlineError(t("ExamGeneration.validation.draftMissing"));
      return;
    }

    if (
      state.draftExam.status === ExamStatus.CONFIRMED ||
      state.draftExam.status === ExamStatus.MOCK_DOWNLOADED
    ) {
      setState((current) => ({
        ...current,
        currentStep: 4,
        inlineError: undefined,
      }));
      return;
    }

    setState((current) => ({
      ...current,
      inlineError: undefined,
      isConfirming: true,
    }));

    try {
      const { data } = await client.mutate<
        ConfirmExamMutationData,
        ConfirmExamMutationVariables
      >({
        mutation: CONFIRM_EXAM_MUTATION,
        variables: {
          input: {
            examId: state.draftExam.examId,
          },
        },
      });

      if (!data?.confirmExam.exam) {
        throw new Error(t("ExamGeneration.validation.confirmFailed"));
      }

      startTransition(() => {
        setState((current) => ({
          ...current,
          currentStep: 4,
          draftExam: data.confirmExam.exam,
          inlineError: undefined,
          isConfirming: false,
        }));
      });
      onArchiveUpdated?.();
    } catch (error) {
      startTransition(() => {
        setState((current) => ({
          ...current,
          inlineError: getErrorMessage(
            error,
            t("ExamGeneration.validation.confirmFailed"),
          ),
          isConfirming: false,
        }));
      });
    }
  }

  async function downloadDraft() {
    if (!state.draftExam) {
      return;
    }

    setState((current) => ({
      ...current,
      isDownloading: true,
    }));

    try {
      await downloadMockPdf({
        examId: state.draftExam.examId,
        mockPdfUrl: state.draftExam.mockPdfUrl,
      });

      startTransition(() => {
        setState((current) => ({
          ...current,
          hasDownloaded: true,
          isDownloading: false,
        }));
      });

      onArchiveUpdated?.();
      onToast?.({
        message: t("ExamGeneration.toast.downloadSuccess"),
        tone: "success",
      });
    } catch (error) {
      const retry = () => {
        void downloadDraft();
      };

      startTransition(() => {
        setState((current) => ({
          ...current,
          isDownloading: false,
        }));
      });

      onToast?.({
        actionLabel: t("ExamGeneration.common.retry"),
        message: getErrorMessage(
          error,
          t("ExamGeneration.toast.downloadError"),
        ),
        onAction: retry,
        tone: "error",
      });
    }
  }

  return {
    currentStep: state.currentStep,
    draftExam: state.draftExam,
    hasDownloaded: state.hasDownloaded,
    inlineError: state.inlineError,
    isConfirming: state.isConfirming,
    isDownloading: state.isDownloading,
    isExamTopicsLoading: state.isExamTopicsLoading,
    isGenerating: state.isGenerating,
    isSubjectLoading: state.isSubjectLoading,
    selectedStudent,
    selectedTopic: state.subjectTopics.find(
      (topic) => topic.topicId === state.selectedTopicId,
    ),
    selectedTopicsForDraft: state.selectedTopicsForDraft,
    state,
    stepCount: STEP_COUNT,
    stepLabels,
    subjectOptions: [...TEST_SUBJECTS],
    subjectTopics: state.subjectTopics,
    actions: {
      clearInlineError: () => setInlineError(undefined),
      confirmDraft,
      downloadDraft,
      goBack: () => {
        setState((current) => ({
          ...current,
          currentStep: Math.max(0, current.currentStep - 1),
          inlineError: undefined,
        }));
      },
      goToConfigure: () => {
        setState((current) => ({
          ...current,
          currentStep: 2,
          inlineError: undefined,
        }));
      },
      goToConfirm: () => {
        if (!state.draftExam) {
          setInlineError(t("ExamGeneration.validation.draftMissing"));
          return;
        }

        setState((current) => ({
          ...current,
          currentStep: 4,
          inlineError: undefined,
        }));
      },
      goToNext: () => {
        if (state.currentStep === 0 && !state.studentId) {
          setInlineError(t("ExamGeneration.validation.studentRequired"));
          return;
        }

        if (state.currentStep === 1) {
          if (!state.examType) {
            setInlineError(t("ExamGeneration.validation.examTypeRequired"));
            return;
          }

          if (state.examType === ExamType.EXAM && !state.selectedQuarter) {
            setInlineError(t("ExamGeneration.validation.quarterRequired"));
            return;
          }

          if (
            state.examType === ExamType.TEST &&
            (!state.selectedSubject || !state.selectedTopicId)
          ) {
            setInlineError(t("ExamGeneration.validation.topicRequired"));
            return;
          }
        }

        if (state.currentStep === 2) {
          void generateDraft();
          return;
        }

        setState((current) => ({
          ...current,
          currentStep: Math.min(current.currentStep + 1, STEP_COUNT - 1),
          inlineError: undefined,
        }));
      },
      regenerateDraft: () => {
        void generateDraft();
      },
      resetFlow: () => {
        startTransition(() => {
          setState({
            currentStep: 0,
            difficulty: DifficultyLevel.MEDIUM,
            duration: Duration.SHORT,
            subjectTopics: [],
            examTopicPool: [],
            selectedTopicsForDraft: [],
            isSubjectLoading: false,
            isExamTopicsLoading: false,
            isGenerating: false,
            isConfirming: false,
            isDownloading: false,
            hasDownloaded: false,
          });
        });
      },
      selectExamType: (examType: ExamType) => {
        markDraftDirty();
        setState((current) => ({
          ...current,
          currentStep: Math.max(current.currentStep, 1),
          examType,
          examTopicPool: [],
          inlineError: undefined,
          selectedQuarter:
            examType === ExamType.EXAM ? current.selectedQuarter : undefined,
          selectedSubject:
            examType === ExamType.TEST ? current.selectedSubject : undefined,
          selectedTopicId:
            examType === ExamType.TEST ? current.selectedTopicId : undefined,
          selectedTopicsForDraft: [],
          subjectTopics:
            examType === ExamType.TEST ? current.subjectTopics : [],
        }));

        if (examType === ExamType.EXAM) {
          void ensureExamTopicPool();
        }
      },
      selectQuarter: (quarter: ExamQuarter) => {
        markDraftDirty();
        setState((current) => ({
          ...current,
          inlineError: undefined,
          selectedQuarter: quarter,
        }));
      },
      selectStudent: (studentId: string) => {
        resetDraftState();
        setState((current) => ({
          ...current,
          examTopicPool: [],
          inlineError: undefined,
          selectedSubject: undefined,
          selectedTopicId: undefined,
          studentId,
          subjectTopics: [],
        }));
      },
      selectSubject: (subject: string) => {
        markDraftDirty();
        setState((current) => ({
          ...current,
          inlineError: undefined,
          selectedSubject: subject,
          selectedTopicId: undefined,
        }));
        void getTopicsForSubject(subject);
      },
      selectTopicId: (topicId: string) => {
        markDraftDirty();
        setState((current) => ({
          ...current,
          inlineError: undefined,
          selectedTopicId: topicId,
        }));
      },
      setDifficulty: (difficulty: DifficultyLevel) => {
        markDraftDirty();
        setState((current) => ({
          ...current,
          difficulty,
          inlineError: undefined,
        }));
      },
      setDuration: (duration: Duration) => {
        markDraftDirty();
        setState((current) => ({
          ...current,
          duration,
          inlineError: undefined,
        }));
      },
    },
  };
}
