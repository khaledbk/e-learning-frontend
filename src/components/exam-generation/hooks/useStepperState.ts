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
import type { ExamQuarter } from "@/lib/exam-generation/catalog";
import { downloadAssessmentBundle } from "@/lib/exam-generation/download";
import {
  CONFIRM_EXAM_MUTATION,
  GENERATE_EXAM_DRAFT_MUTATION,
  GET_EXAM_QUARTER_AVAILABILITY_BY_GRADE_AND_REGION_QUERY,
  GET_SUBJECT_CATALOG_BY_GRADE_AND_REGION_QUERY,
  GET_TOPICS_BY_GRADE_AND_SUBJECT_QUERY,
  RECONFIGURE_AND_REGENERATE_MUTATION,
  type ConfirmExamMutationData,
  type ConfirmExamMutationVariables,
  type ExamQuarterAvailabilityRecord,
  type ExamRecord,
  type GenerateExamDraftMutationData,
  type GenerateExamDraftMutationVariables,
  type GetExamQuarterAvailabilityByGradeAndRegionQueryData,
  type GetExamQuarterAvailabilityByGradeAndRegionQueryVariables,
  type GetSubjectCatalogByGradeAndRegionQueryData,
  type GetSubjectCatalogByGradeAndRegionQueryVariables,
  type GetTopicsByGradeAndSubjectQueryData,
  type GetTopicsByGradeAndSubjectQueryVariables,
  type ReconfigureAndRegenerateMutationData,
  type ReconfigureAndRegenerateMutationVariables,
  type SubjectCatalogRecord,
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
  subjectCatalog: SubjectCatalogRecord[];
  subjectTopics: TopicRecord[];
  examQuarterAvailability: ExamQuarterAvailabilityRecord[];
  draftExam?: ExamRecord;
  selectedTopicsForDraft: TopicRecord[];
  submittedFingerprint?: string;
  inlineError?: string;
  isSubjectCatalogLoading: boolean;
  isSubjectLoading: boolean;
  isQuarterAvailabilityLoading: boolean;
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

function normalizeDurationForExamType(
  examType: ExamType | undefined,
  duration: Duration | undefined,
): Duration | undefined {
  if (!duration) {
    return duration;
  }

  if (examType === ExamType.TEST && duration !== Duration.SHORT) {
    return Duration.SHORT;
  }

  return duration;
}

function getClearedDraftFields() {
  return {
    draftExam: undefined,
    hasDownloaded: false,
    selectedTopicsForDraft: [],
    submittedFingerprint: undefined,
  } satisfies Pick<
    StepperState,
    | "draftExam"
    | "hasDownloaded"
    | "selectedTopicsForDraft"
    | "submittedFingerprint"
  >;
}

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

function buildAvailabilityKey(input: {
  studentId: string;
  grade: number;
  region: string;
  difficulty: DifficultyLevel;
  duration: Duration;
}): string {
  return `${input.studentId}:${input.grade}:${input.region}:${input.difficulty}:${input.duration}`;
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

function sanitizeTopicSelections(
  topicSelections: readonly (TopicSelectionInput & { __typename?: string })[],
): TopicSelectionInput[] {
  return topicSelections.map((selection) => ({
    topicId: selection.topicId,
    numQuestions: selection.numQuestions,
    difficulty: selection.difficulty,
  }));
}

function stripTypenamesDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripTypenamesDeep(item)) as T;
  }

  if (value && typeof value === "object") {
    const sanitizedEntries = Object.entries(value)
      .filter(([key]) => key !== "__typename")
      .map(([key, nestedValue]) => [key, stripTypenamesDeep(nestedValue)]);

    return Object.fromEntries(sanitizedEntries) as T;
  }

  return value;
}

export function useStepperState({
  lang,
  session,
  onArchiveUpdated,
  onToast,
}: UseStepperStateOptions) {
  const client = useApolloClient();
  const t = getTranslator(lang);
  const [subjectCatalogCache, setSubjectCatalogCache] = useState<
    Record<string, SubjectCatalogRecord[]>
  >({});
  const [subjectTopicCache, setSubjectTopicCache] = useState<
    Record<string, TopicRecord[]>
  >({});
  const [quarterAvailabilityCache, setQuarterAvailabilityCache] = useState<
    Record<string, ExamQuarterAvailabilityRecord[]>
  >({});
  const [state, setState] = useState<StepperState>({
    currentStep: 0,
    difficulty: DifficultyLevel.MEDIUM,
    duration: Duration.SHORT,
    subjectCatalog: [],
    subjectTopics: [],
    examQuarterAvailability: [],
    selectedTopicsForDraft: [],
    isSubjectCatalogLoading: false,
    isSubjectLoading: false,
    isQuarterAvailabilityLoading: false,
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
      ...getClearedDraftFields(),
    }));
  }

  function clearDraftInState(current: StepperState): StepperState {
    return {
      ...current,
      ...getClearedDraftFields(),
    };
  }

  function invalidateDraftState(message?: string) {
    setState((current) => ({
      ...clearDraftInState(current),
      inlineError: message,
    }));
  }

  function setInlineError(message?: string) {
    setState((current) => ({
      ...current,
      inlineError: message,
    }));
  }

  function resolveAvailabilityRequest(input?: {
    studentId?: string;
    grade?: number;
    difficulty?: DifficultyLevel;
    duration?: Duration;
  }) {
    const studentId = input?.studentId ?? selectedStudent?.studentId;
    const grade = input?.grade ?? selectedStudent?.grade;
    const difficulty = input?.difficulty ?? state.difficulty;
    const duration = input?.duration ?? state.duration;

    if (!studentId || !grade || !difficulty || !duration) {
      return null;
    }

    return {
      studentId,
      grade,
      difficulty,
      duration,
      region: session.parent.region,
    };
  }

  async function ensureSubjectCatalog(input?: {
    studentId?: string;
    grade?: number;
    difficulty?: DifficultyLevel;
    duration?: Duration;
  }): Promise<SubjectCatalogRecord[]> {
    const availability = resolveAvailabilityRequest(input);

    if (!availability) {
      return [];
    }

    const cacheKey = `${buildAvailabilityKey(availability)}:subjects`;
    const cachedCatalog = subjectCatalogCache[cacheKey];

    if (cachedCatalog) {
      startTransition(() => {
        setState((current) => {
          if (
            current.studentId !== availability.studentId ||
            current.difficulty !== availability.difficulty ||
            current.duration !== availability.duration
          ) {
            return current;
          }

          return {
            ...current,
            isSubjectCatalogLoading: false,
            subjectCatalog: cachedCatalog,
          };
        });
      });

      return cachedCatalog;
    }

    setState((current) => ({
      ...current,
      inlineError: undefined,
      isSubjectCatalogLoading: true,
      subjectCatalog: [],
    }));

    try {
      const { data } = await client.query<
        GetSubjectCatalogByGradeAndRegionQueryData,
        GetSubjectCatalogByGradeAndRegionQueryVariables
      >({
        query: GET_SUBJECT_CATALOG_BY_GRADE_AND_REGION_QUERY,
        variables: {
          grade: availability.grade,
          region: availability.region,
          difficulty: availability.difficulty,
          duration: availability.duration,
        },
        fetchPolicy: "network-only",
      });
      const nextCatalog = data?.getSubjectCatalogByGradeAndRegion ?? [];

      startTransition(() => {
        setSubjectCatalogCache((currentCache) => ({
          ...currentCache,
          [cacheKey]: nextCatalog,
        }));
        setState((current) => {
          if (
            current.studentId !== availability.studentId ||
            current.difficulty !== availability.difficulty ||
            current.duration !== availability.duration
          ) {
            return current;
          }

          return {
            ...current,
            isSubjectCatalogLoading: false,
            subjectCatalog: nextCatalog,
          };
        });
      });

      return nextCatalog;
    } catch (error) {
      startTransition(() => {
        setState((current) => ({
          ...current,
          inlineError: getErrorMessage(
            error,
            t("ExamGeneration.validation.subjectCatalogLoadFailed"),
          ),
          isSubjectCatalogLoading: false,
          subjectCatalog: [],
        }));
      });

      return [];
    }
  }

  async function getTopicsForSubject(
    subject: string,
    input?: {
      studentId?: string;
      grade?: number;
      difficulty?: DifficultyLevel;
      duration?: Duration;
    },
  ): Promise<TopicRecord[]> {
    const availability = resolveAvailabilityRequest(input);

    if (!availability) {
      return [];
    }

    const cacheKey = `${buildAvailabilityKey(availability)}:subject:${subject}`;
    const cachedTopics = subjectTopicCache[cacheKey];

    if (cachedTopics) {
      startTransition(() => {
        setState((current) => {
          if (
            current.studentId !== availability.studentId ||
            current.difficulty !== availability.difficulty ||
            current.duration !== availability.duration ||
            current.selectedSubject !== subject
          ) {
            return current;
          }

          return {
            ...current,
            subjectTopics: cachedTopics,
            isSubjectLoading: false,
          };
        });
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
          grade: availability.grade,
          region: availability.region,
          subject,
          difficulty: availability.difficulty,
          duration: availability.duration,
        },
        fetchPolicy: "network-only",
      });
      const nextTopics = data?.getTopicsByGradeAndSubject ?? [];

      startTransition(() => {
        setSubjectTopicCache((currentCache) => ({
          ...currentCache,
          [cacheKey]: nextTopics,
        }));
        setState((current) => {
          if (
            current.studentId !== availability.studentId ||
            current.difficulty !== availability.difficulty ||
            current.duration !== availability.duration ||
            current.selectedSubject !== subject
          ) {
            return current;
          }

          return {
            ...current,
            isSubjectLoading: false,
            subjectTopics: nextTopics,
          };
        });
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

  async function ensureQuarterAvailability(input?: {
    studentId?: string;
    grade?: number;
    difficulty?: DifficultyLevel;
    duration?: Duration;
  }): Promise<ExamQuarterAvailabilityRecord[]> {
    const availability = resolveAvailabilityRequest(input);

    if (!availability) {
      return [];
    }

    const cacheKey = `${buildAvailabilityKey(availability)}:quarters`;
    const cachedQuarters = quarterAvailabilityCache[cacheKey];

    if (cachedQuarters) {
      startTransition(() => {
        setState((current) => {
          if (
            current.studentId !== availability.studentId ||
            current.difficulty !== availability.difficulty ||
            current.duration !== availability.duration
          ) {
            return current;
          }

          return {
            ...current,
            examQuarterAvailability: cachedQuarters,
            isQuarterAvailabilityLoading: false,
          };
        });
      });

      return cachedQuarters;
    }

    setState((current) => ({
      ...current,
      examQuarterAvailability: [],
      inlineError: undefined,
      isQuarterAvailabilityLoading: true,
    }));

    try {
      const { data } = await client.query<
        GetExamQuarterAvailabilityByGradeAndRegionQueryData,
        GetExamQuarterAvailabilityByGradeAndRegionQueryVariables
      >({
        query: GET_EXAM_QUARTER_AVAILABILITY_BY_GRADE_AND_REGION_QUERY,
        variables: {
          grade: availability.grade,
          region: availability.region,
          difficulty: availability.difficulty,
          duration: availability.duration,
        },
        fetchPolicy: "network-only",
      });
      const nextQuarters =
        data?.getExamQuarterAvailabilityByGradeAndRegion ?? [];

      startTransition(() => {
        setQuarterAvailabilityCache((currentCache) => ({
          ...currentCache,
          [cacheKey]: nextQuarters,
        }));
        setState((current) => {
          if (
            current.studentId !== availability.studentId ||
            current.difficulty !== availability.difficulty ||
            current.duration !== availability.duration
          ) {
            return current;
          }

          return {
            ...current,
            examQuarterAvailability: nextQuarters,
            isQuarterAvailabilityLoading: false,
          };
        });
      });

      return nextQuarters;
    } catch (error) {
      startTransition(() => {
        setState((current) => ({
          ...current,
          examQuarterAvailability: [],
          inlineError: getErrorMessage(
            error,
            t("ExamGeneration.validation.examTopicsFailed"),
          ),
          isQuarterAvailabilityLoading: false,
        }));
      });

      return [];
    }
  }

  async function refreshTestAvailability(input: {
    studentId?: string;
    grade?: number;
    difficulty: DifficultyLevel;
    duration: Duration;
    selectedSubject?: string;
    selectedTopicId?: string;
  }) {
    const nextCatalog = await ensureSubjectCatalog(input);

    if (!input.selectedSubject) {
      return;
    }

    const selectedSubject = nextCatalog.find(
      (subject) => subject.subject === input.selectedSubject,
    );

    if (!selectedSubject?.isSelectable) {
      startTransition(() => {
        setState((current) => ({
          ...clearDraftInState(current),
          inlineError: t(
            "ExamGeneration.validation.selectionBecameUnavailable",
          ),
          selectedSubject: undefined,
          selectedTopicId: undefined,
          subjectTopics: [],
        }));
      });
      return;
    }

    const nextTopics = await getTopicsForSubject(input.selectedSubject, input);

    if (!input.selectedTopicId) {
      return;
    }

    const selectedTopic = nextTopics.find(
      (topic) => topic.topicId === input.selectedTopicId,
    );

    if (!selectedTopic?.isSelectable) {
      startTransition(() => {
        setState((current) => ({
          ...clearDraftInState(current),
          inlineError: t(
            "ExamGeneration.validation.selectionBecameUnavailable",
          ),
          selectedTopicId: undefined,
        }));
      });
    }
  }

  async function refreshQuarterAvailability(input: {
    studentId?: string;
    grade?: number;
    difficulty: DifficultyLevel;
    duration: Duration;
    selectedQuarter?: ExamQuarter;
  }) {
    const nextQuarters = await ensureQuarterAvailability(input);

    if (!input.selectedQuarter) {
      return;
    }

    const selectedQuarter = nextQuarters.find(
      (quarter) => quarter.quarterKey === input.selectedQuarter,
    );

    if (!selectedQuarter?.isSelectable) {
      startTransition(() => {
        setState((current) => ({
          ...clearDraftInState(current),
          inlineError: t(
            "ExamGeneration.validation.selectionBecameUnavailable",
          ),
          selectedQuarter: undefined,
        }));
      });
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
    let topicSelections: TopicSelectionInput[] = [];

    if (state.examType === ExamType.EXAM) {
      if (!state.selectedQuarter) {
        setInlineError(t("ExamGeneration.validation.quarterRequired"));
        return null;
      }

      const quarterAvailability =
        state.examQuarterAvailability.length > 0
          ? state.examQuarterAvailability
          : await ensureQuarterAvailability();
      const selectedQuarter = quarterAvailability.find(
        (quarter) => quarter.quarterKey === state.selectedQuarter,
      );

      if (!selectedQuarter?.isSelectable) {
        setInlineError(t("ExamGeneration.validation.quarterRequired"));
        return null;
      }

      selectedTopics = selectedQuarter.selectedTopics;
      topicSelections = selectedQuarter.topicSelections;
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
      const selectedTopic = topics.find(
        (topic) => topic.topicId === state.selectedTopicId,
      );

      if (!selectedTopic?.isSelectable) {
        setInlineError(t("ExamGeneration.validation.topicRequired"));
        return null;
      }

      selectedTopics = [selectedTopic];
      topicSelections = [
        {
          topicId: selectedTopic.topicId,
          numQuestions: selectedTopic.requiredQuestionCount,
          difficulty: state.difficulty,
        },
      ];
    }

    if (selectedTopics.length === 0 || topicSelections.length === 0) {
      setInlineError(t("ExamGeneration.validation.noTopicsAvailable"));
      return null;
    }

    const sanitizedTopicSelections = sanitizeTopicSelections(topicSelections);

    const fingerprint = createFingerprint({
      difficulty: state.difficulty,
      duration: state.duration,
      examType: state.examType,
      selectedQuarter: state.selectedQuarter,
      selectedSubject: state.selectedSubject,
      selectedTopicId: state.selectedTopicId,
      studentId: selectedStudent.studentId,
      topicSelections: sanitizedTopicSelections,
    });

    return {
      fingerprint,
      selectedTopics,
      topicSelections: sanitizedTopicSelections,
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
        const variables = stripTypenamesDeep<ReconfigureAndRegenerateMutationVariables>(
          {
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
        );

        const { data } = await client.mutate<
          ReconfigureAndRegenerateMutationData,
          ReconfigureAndRegenerateMutationVariables
        >({
          mutation: RECONFIGURE_AND_REGENERATE_MUTATION,
          variables,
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

      const variables = stripTypenamesDeep<GenerateExamDraftMutationVariables>({
        input: {
          config: {
            duration: state.duration,
            examType: state.examType,
            topicSelections: blueprint.topicSelections,
          },
          idempotencyKey: nextIdempotencyKey,
          studentId: selectedStudent.studentId,
        },
      });

      const { data } = await client.mutate<
        GenerateExamDraftMutationData,
        GenerateExamDraftMutationVariables
      >({
        mutation: GENERATE_EXAM_DRAFT_MUTATION,
        variables,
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
      await downloadAssessmentBundle({
        examId: state.draftExam.examId,
        downloadBundleUrl: state.draftExam.downloadBundleUrl,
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

  const selectedTopicRecord = state.subjectTopics.find(
    (topic) => topic.topicId === state.selectedTopicId,
  );
  const selectedQuarterRecord = state.examQuarterAvailability.find(
    (quarter) => quarter.quarterKey === state.selectedQuarter,
  );
  const canGenerate =
    Boolean(selectedStudent && state.difficulty && state.duration) &&
    (state.examType === ExamType.TEST
      ? Boolean(
          state.selectedSubject &&
          state.selectedTopicId &&
          selectedTopicRecord?.isSelectable,
        )
      : Boolean(state.selectedQuarter && selectedQuarterRecord?.isSelectable));

  return {
    currentStep: state.currentStep,
    draftExam: state.draftExam,
    hasDownloaded: state.hasDownloaded,
    canGenerate,
    inlineError: state.inlineError,
    isConfirming: state.isConfirming,
    isDownloading: state.isDownloading,
    isQuarterAvailabilityLoading: state.isQuarterAvailabilityLoading,
    isGenerating: state.isGenerating,
    isSubjectCatalogLoading: state.isSubjectCatalogLoading,
    isSubjectLoading: state.isSubjectLoading,
    selectedStudent,
    selectedTopic: selectedTopicRecord,
    selectedQuarterAvailability: selectedQuarterRecord,
    selectedTopicsForDraft: state.selectedTopicsForDraft,
    state,
    stepCount: STEP_COUNT,
    stepLabels,
    examQuarterAvailability: state.examQuarterAvailability,
    subjectOptions: state.subjectCatalog,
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

          if (
            state.examType === ExamType.EXAM &&
            (!state.selectedQuarter || !selectedQuarterRecord?.isSelectable)
          ) {
            setInlineError(t("ExamGeneration.validation.quarterRequired"));
            return;
          }

          if (
            state.examType === ExamType.TEST &&
            (!state.selectedSubject ||
              !state.selectedTopicId ||
              !selectedTopicRecord?.isSelectable)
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
            subjectCatalog: [],
            subjectTopics: [],
            examQuarterAvailability: [],
            selectedTopicsForDraft: [],
            isSubjectCatalogLoading: false,
            isSubjectLoading: false,
            isQuarterAvailabilityLoading: false,
            isGenerating: false,
            isConfirming: false,
            isDownloading: false,
            hasDownloaded: false,
          });
        });
      },
      selectExamType: (examType: ExamType) => {
        const nextDuration = normalizeDurationForExamType(
          examType,
          state.duration,
        );

        setState((current) => ({
          ...clearDraftInState(current),
          currentStep: Math.max(current.currentStep, 1),
          duration: nextDuration,
          examType,
          examQuarterAvailability:
            examType === ExamType.EXAM ? current.examQuarterAvailability : [],
          inlineError: undefined,
          selectedQuarter:
            examType === ExamType.EXAM ? current.selectedQuarter : undefined,
          selectedSubject:
            examType === ExamType.TEST ? current.selectedSubject : undefined,
          selectedTopicId:
            examType === ExamType.TEST ? current.selectedTopicId : undefined,
          subjectTopics:
            examType === ExamType.TEST ? current.subjectTopics : [],
        }));

        if (selectedStudent && state.difficulty && state.duration) {
          if (examType === ExamType.EXAM) {
            void refreshQuarterAvailability({
              studentId: selectedStudent.studentId,
              grade: selectedStudent.grade,
              difficulty: state.difficulty,
              duration: nextDuration ?? state.duration,
              selectedQuarter: state.selectedQuarter,
            });
          }

          if (examType === ExamType.TEST) {
            void refreshTestAvailability({
              studentId: selectedStudent.studentId,
              grade: selectedStudent.grade,
              difficulty: state.difficulty,
              duration: nextDuration ?? state.duration,
              selectedSubject: state.selectedSubject,
              selectedTopicId: state.selectedTopicId,
            });
          }
        }
      },
      selectQuarter: (quarter: ExamQuarter) => {
        setState((current) => ({
          ...clearDraftInState(current),
          inlineError: undefined,
          selectedQuarter: quarter,
        }));
      },
      selectStudent: (studentId: string) => {
        const nextStudent = students.find(
          (student) => student.studentId === studentId,
        );

        resetDraftState();
        setState((current) => ({
          ...current,
          examQuarterAvailability: [],
          inlineError: undefined,
          selectedQuarter: undefined,
          selectedSubject: undefined,
          selectedTopicId: undefined,
          studentId,
          subjectCatalog: [],
          subjectTopics: [],
        }));

        if (nextStudent && state.difficulty && state.duration) {
          void ensureSubjectCatalog({
            studentId: nextStudent.studentId,
            grade: nextStudent.grade,
            difficulty: state.difficulty,
            duration: state.duration,
          });

          if (state.examType === ExamType.EXAM) {
            void ensureQuarterAvailability({
              studentId: nextStudent.studentId,
              grade: nextStudent.grade,
              difficulty: state.difficulty,
              duration: state.duration,
            });
          }
        }
      },
      selectSubject: (subject: string) => {
        const nextSubject = subject || undefined;
        setState((current) => ({
          ...clearDraftInState(current),
          inlineError: undefined,
          selectedSubject: nextSubject,
          selectedTopicId: undefined,
          subjectTopics: [],
        }));

        if (nextSubject) {
          void getTopicsForSubject(nextSubject);
        }
      },
      selectTopicId: (topicId: string) => {
        setState((current) => ({
          ...clearDraftInState(current),
          inlineError: undefined,
          selectedTopicId: topicId || undefined,
        }));
      },
      setDifficulty: (difficulty: DifficultyLevel) => {
        setState((current) => ({
          ...clearDraftInState(current),
          difficulty,
          inlineError: undefined,
        }));

        if (selectedStudent && state.duration) {
          if (state.examType === ExamType.EXAM) {
            void refreshQuarterAvailability({
              studentId: selectedStudent.studentId,
              grade: selectedStudent.grade,
              difficulty,
              duration: state.duration,
              selectedQuarter: state.selectedQuarter,
            });
          } else {
            void refreshTestAvailability({
              studentId: selectedStudent.studentId,
              grade: selectedStudent.grade,
              difficulty,
              duration: state.duration,
              selectedSubject: state.selectedSubject,
              selectedTopicId: state.selectedTopicId,
            });
          }
        }
      },
      setDuration: (duration: Duration) => {
        const nextDuration =
          normalizeDurationForExamType(state.examType, duration) ?? duration;

        setState((current) => ({
          ...clearDraftInState(current),
          duration: nextDuration,
          inlineError: undefined,
        }));

        if (selectedStudent && state.difficulty) {
          if (state.examType === ExamType.EXAM) {
            void refreshQuarterAvailability({
              studentId: selectedStudent.studentId,
              grade: selectedStudent.grade,
              difficulty: state.difficulty,
              duration: nextDuration,
              selectedQuarter: state.selectedQuarter,
            });
          } else {
            void refreshTestAvailability({
              studentId: selectedStudent.studentId,
              grade: selectedStudent.grade,
              difficulty: state.difficulty,
              duration: nextDuration,
              selectedSubject: state.selectedSubject,
              selectedTopicId: state.selectedTopicId,
            });
          }
        }
      },
    },
  };
}
