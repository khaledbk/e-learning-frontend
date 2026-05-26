import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MockedProvider } from "@apollo/client/testing/react";
import {
  DifficultyLevel,
  Duration,
  ExamStatus,
  ExamType,
  LanguagePreference,
  QuestionType,
  Region,
  email,
  parentId,
} from "@e-learning/types";
import { AssessmentStepper } from "@/components/exam-generation/AssessmentStepper";
import {
  CONFIRM_EXAM_MUTATION,
  GENERATE_EXAM_DRAFT_MUTATION,
  GET_EXAM_QUARTER_AVAILABILITY_BY_GRADE_AND_REGION_QUERY,
  GET_SUBJECT_CATALOG_BY_GRADE_AND_REGION_QUERY,
  GET_TOPICS_BY_GRADE_AND_SUBJECT_QUERY,
} from "@/lib/exam-generation/graphql";

jest.mock("@/lib/exam-generation/idempotency", () => ({
  createIdempotencyKey: jest.fn().mockResolvedValue("a".repeat(64)),
}));

const downloadAssessmentBundle = jest.fn();

jest.mock("@/lib/exam-generation/download", () => ({
  downloadAssessmentBundle: (...args: unknown[]) =>
    downloadAssessmentBundle(...args),
}));

const session = {
  isAuthenticated: true,
  studentCount: 1,
  students: [
    {
      studentId: "student-123",
      name: "Camille",
      dob: new Date("2016-09-01"),
      grade: 4,
    },
  ],
  parent: {
    parentId: parentId("018f77f7-b5de-79ce-95d5-1c7a34d59654"),
    email: email("parent@example.com"),
    firstName: "Ariane",
    lastName: "Tremblay",
    region: Region.QC,
    languagePreference: LanguagePreference.FR,
  },
};

function buildSubjectCatalogMock(input?: {
  grade?: number;
  difficulty?: DifficultyLevel;
  duration?: Duration;
  subjects?: readonly Record<string, unknown>[];
}) {
  return {
    request: {
      query: GET_SUBJECT_CATALOG_BY_GRADE_AND_REGION_QUERY,
      variables: {
        grade: input?.grade ?? 4,
        region: Region.QC,
        difficulty: input?.difficulty ?? DifficultyLevel.MEDIUM,
        duration: input?.duration ?? Duration.SHORT,
      },
    },
    result: {
      data: {
        getSubjectCatalogByGradeAndRegion: input?.subjects ?? [
          {
            subject: "Mathématiques",
            nameEn: "Mathematics",
            nameFr: "Mathématiques",
            availableTopicCount: 1,
            availableQuestionCount: 6,
            isSelectable: true,
            isExamEligible: true,
            hasInferredCoverage: false,
          },
          {
            subject: "Éducation physique et à la santé",
            nameEn: "Health and Physical Education",
            nameFr: "Éducation physique et à la santé",
            availableTopicCount: 0,
            availableQuestionCount: 0,
            isSelectable: false,
            isExamEligible: false,
            hasInferredCoverage: false,
          },
        ],
      },
    },
  };
}

function buildTopicQueryMock(input?: {
  grade?: number;
  subject?: string;
  difficulty?: DifficultyLevel;
  duration?: Duration;
  topics?: readonly Record<string, unknown>[];
}) {
  return {
    request: {
      query: GET_TOPICS_BY_GRADE_AND_SUBJECT_QUERY,
      variables: {
        grade: input?.grade ?? 4,
        region: Region.QC,
        subject: input?.subject ?? "Mathématiques",
        difficulty: input?.difficulty ?? DifficultyLevel.MEDIUM,
        duration: input?.duration ?? Duration.SHORT,
      },
    },
    result: {
      data: {
        getTopicsByGradeAndSubject: input?.topics ?? [
          {
            topicId: "topic-math-fractions",
            nameEn: "Fractions",
            nameFr: "Fractions",
            gradeLevels: [4],
            subject: "Mathématiques",
            region: Region.QC,
            parentTopicId: "topic-math-root",
            availableQuestionCount: 6,
            requiredQuestionCount: 6,
            isSelectable: true,
            hasInferredCoverage: false,
          },
        ],
      },
    },
  };
}

function buildQuarterAvailabilityMock(input?: {
  grade?: number;
  difficulty?: DifficultyLevel;
  duration?: Duration;
  quarters?: readonly Record<string, unknown>[];
}) {
  return {
    request: {
      query: GET_EXAM_QUARTER_AVAILABILITY_BY_GRADE_AND_REGION_QUERY,
      variables: {
        grade: input?.grade ?? 4,
        region: Region.QC,
        difficulty: input?.difficulty ?? DifficultyLevel.MEDIUM,
        duration: input?.duration ?? Duration.SHORT,
      },
    },
    result: {
      data: {
        getExamQuarterAvailabilityByGradeAndRegion: input?.quarters ?? [
          {
            quarterKey: "Q1",
            isSelectable: true,
            qualifyingTopicCount: 3,
            requiredTopicCount: 3,
            selectedTopics: [
              {
                topicId: "quarter-q1-topic-1",
                nameEn: "Numbers",
                nameFr: "Nombres",
                gradeLevels: [4],
                subject: "Mathématiques",
                region: Region.QC,
                parentTopicId: "topic-math-root",
                availableQuestionCount: 4,
                requiredQuestionCount: 0,
                isSelectable: true,
                hasInferredCoverage: false,
              },
              {
                topicId: "quarter-q1-topic-2",
                nameEn: "Measurement",
                nameFr: "Mesure",
                gradeLevels: [4],
                subject: "Mathématiques",
                region: Region.QC,
                parentTopicId: "topic-math-root",
                availableQuestionCount: 4,
                requiredQuestionCount: 0,
                isSelectable: true,
                hasInferredCoverage: false,
              },
              {
                topicId: "quarter-q1-topic-3",
                nameEn: "Geometry",
                nameFr: "Géométrie",
                gradeLevels: [4],
                subject: "Mathématiques",
                region: Region.QC,
                parentTopicId: "topic-math-root",
                availableQuestionCount: 4,
                requiredQuestionCount: 0,
                isSelectable: true,
                hasInferredCoverage: false,
              },
            ],
            topicSelections: [
              {
                topicId: "quarter-q1-topic-1",
                numQuestions: 2,
                difficulty: input?.difficulty ?? DifficultyLevel.MEDIUM,
              },
              {
                topicId: "quarter-q1-topic-2",
                numQuestions: 2,
                difficulty: input?.difficulty ?? DifficultyLevel.MEDIUM,
              },
              {
                topicId: "quarter-q1-topic-3",
                numQuestions: 2,
                difficulty: input?.difficulty ?? DifficultyLevel.MEDIUM,
              },
            ],
          },
          {
            quarterKey: "Q2",
            isSelectable: false,
            qualifyingTopicCount: 1,
            requiredTopicCount: 3,
            selectedTopics: [],
            topicSelections: [],
          },
          {
            quarterKey: "Q3",
            isSelectable: false,
            qualifyingTopicCount: 0,
            requiredTopicCount: 3,
            selectedTopics: [],
            topicSelections: [],
          },
          {
            quarterKey: "Q4",
            isSelectable: false,
            qualifyingTopicCount: 0,
            requiredTopicCount: 3,
            selectedTopics: [],
            topicSelections: [],
          },
        ],
      },
    },
  };
}

function buildExamResult(overrides: Partial<Record<string, unknown>> = {}) {
  return {
    examId: "018f77f8-9b08-7bbf-bd0a-2285ec4878a1",
    parentId: session.parent.parentId,
    studentId: "student-123",
    status: ExamStatus.DRAFT,
    seed: "seed-123",
    idempotencyKey: "a".repeat(64),
    createdAt: "2026-05-24T10:00:00.000Z",
    confirmedAt: null,
    mockDownloadedAt: null,
    downloadBundleUrl: null,
    mockPdfUrl: null,
    config: {
      examType: ExamType.TEST,
      duration: Duration.SHORT,
      topicSelections: [
        {
          topicId: "topic-math-fractions",
          numQuestions: 6,
          difficulty: DifficultyLevel.MEDIUM,
        },
      ],
    },
    draftQuestions: [
      {
        questionId: "question-1",
        orderInExam: 1,
        question: {
          questionId: "question-1",
          topicId: "topic-math-fractions",
          type: QuestionType.MULTIPLE_CHOICE,
          difficulty: DifficultyLevel.MEDIUM,
          duration: Duration.SHORT,
          textFr: "Quelle fraction correspond à la figure ?",
          textEn: "Which fraction matches the figure?",
          optionsFr: ["1/2", "1/3", "1/4"],
          optionsEn: ["1/2", "1/3", "1/4"],
          correctAnswerIndex: 0,
        },
      },
    ],
    ...overrides,
  };
}

function buildGenerateMock() {
  return {
    request: {
      query: GENERATE_EXAM_DRAFT_MUTATION,
      variables: {
        input: {
          studentId: "student-123",
          idempotencyKey: "a".repeat(64),
          config: {
            examType: ExamType.TEST,
            duration: Duration.SHORT,
            topicSelections: [
              {
                topicId: "topic-math-fractions",
                numQuestions: 6,
                difficulty: DifficultyLevel.MEDIUM,
              },
            ],
          },
        },
      },
    },
    result: {
      data: {
        generateExamDraft: {
          exam: buildExamResult(),
        },
      },
    },
  };
}

function buildExamGenerateMock() {
  return {
    request: {
      query: GENERATE_EXAM_DRAFT_MUTATION,
      variables: {
        input: {
          studentId: "student-123",
          idempotencyKey: "a".repeat(64),
          config: {
            examType: ExamType.EXAM,
            duration: Duration.SHORT,
            topicSelections: [
              {
                topicId: "quarter-q1-topic-1",
                numQuestions: 2,
                difficulty: DifficultyLevel.MEDIUM,
              },
              {
                topicId: "quarter-q1-topic-2",
                numQuestions: 2,
                difficulty: DifficultyLevel.MEDIUM,
              },
              {
                topicId: "quarter-q1-topic-3",
                numQuestions: 2,
                difficulty: DifficultyLevel.MEDIUM,
              },
            ],
          },
        },
      },
    },
    result: {
      data: {
        generateExamDraft: {
          exam: buildExamResult({
            config: {
              examType: ExamType.EXAM,
              duration: Duration.SHORT,
              topicSelections: [
                {
                  topicId: "quarter-q1-topic-1",
                  numQuestions: 2,
                  difficulty: DifficultyLevel.MEDIUM,
                },
                {
                  topicId: "quarter-q1-topic-2",
                  numQuestions: 2,
                  difficulty: DifficultyLevel.MEDIUM,
                },
                {
                  topicId: "quarter-q1-topic-3",
                  numQuestions: 2,
                  difficulty: DifficultyLevel.MEDIUM,
                },
              ],
            },
          }),
        },
      },
    },
  };
}

function buildConfirmMock() {
  return {
    request: {
      query: CONFIRM_EXAM_MUTATION,
      variables: {
        input: {
          examId: "018f77f8-9b08-7bbf-bd0a-2285ec4878a1",
        },
      },
    },
    result: {
      data: {
        confirmExam: {
          exam: buildExamResult({
            status: ExamStatus.CONFIRMED,
            confirmedAt: "2026-05-24T10:03:00.000Z",
            downloadBundleUrl:
              "/exams/018f77f8-9b08-7bbf-bd0a-2285ec4878a1/download-bundle",
          }),
        },
      },
    },
  };
}

function renderStepper(
  mocks: readonly unknown[],
  sessionOverride: typeof session = session,
) {
  return render(
    <MockedProvider mocks={mocks} addTypename={false}>
      <AssessmentStepper lang="fr" session={sessionOverride} />
    </MockedProvider>,
  );
}

async function openTypeStep() {
  fireEvent.click(screen.getByRole("button", { name: /camille/i }));
  fireEvent.click(screen.getByRole("button", { name: /suivant/i }));
}

async function chooseMathTestTheme() {
  fireEvent.click(screen.getByRole("button", { name: /^test$/i }));

  await waitFor(() => {
    expect(
      screen.getByRole("option", { name: /mathématiques/i }),
    ).toBeInTheDocument();
  });

  fireEvent.change(screen.getByLabelText(/matière/i), {
    target: { value: "Mathématiques" },
  });

  await waitFor(() => {
    expect(
      screen.getByRole("option", { name: /fractions/i }),
    ).toBeInTheDocument();
  });

  fireEvent.change(screen.getByLabelText(/thème/i), {
    target: { value: "topic-math-fractions" },
  });
}

async function reachConfigureStep() {
  await openTypeStep();
  await chooseMathTestTheme();
  fireEvent.click(screen.getByRole("button", { name: /suivant/i }));
}

describe("AssessmentStepper", () => {
  beforeEach(() => {
    downloadAssessmentBundle.mockReset();
    downloadAssessmentBundle.mockResolvedValue({
      filename: "assessment_bundle.zip",
    });
  });

  it("shows validation when the parent tries to continue without selecting a student", () => {
    renderStepper([]);

    fireEvent.click(screen.getByRole("button", { name: /suivant/i }));

    expect(
      screen.getByText(/sélectionnez d'abord un élève/i),
    ).toBeInTheDocument();
  });

  it("renders disabled subjects from the backend-driven catalog", async () => {
    renderStepper([buildSubjectCatalogMock()]);

    await openTypeStep();
    fireEvent.click(screen.getByRole("button", { name: /^test$/i }));

    await waitFor(() => {
      expect(
        screen.getByRole("option", {
          name: /éducation physique et à la santé/i,
        }),
      ).toBeDisabled();
    });
  });

  it("shows an empty-state message when no subject is selectable", async () => {
    renderStepper([
      buildSubjectCatalogMock({
        subjects: [
          {
            subject: "Mathématiques",
            nameEn: "Mathematics",
            nameFr: "Mathématiques",
            availableTopicCount: 0,
            availableQuestionCount: 4,
            isSelectable: false,
            isExamEligible: true,
            hasInferredCoverage: false,
          },
          {
            subject: "Français",
            nameEn: "French",
            nameFr: "Français",
            availableTopicCount: 0,
            availableQuestionCount: 5,
            isSelectable: false,
            isExamEligible: true,
            hasInferredCoverage: false,
          },
        ],
      }),
    ]);

    await openTypeStep();
    fireEvent.click(screen.getByRole("button", { name: /^test$/i }));

    await waitFor(() => {
      expect(
        screen.getByText(
          /aucune matière ne répond encore à cette configuration/i,
        ),
      ).toBeInTheDocument();
    });
  });

  it("generates a draft for a selectable test path and shows the review step", async () => {
    renderStepper([
      buildSubjectCatalogMock(),
      buildTopicQueryMock(),
      buildGenerateMock(),
    ]);

    await reachConfigureStep();
    fireEvent.click(
      screen.getByRole("button", { name: /générer le brouillon/i }),
    );

    await waitFor(() => {
      expect(screen.getByText(/relisez le brouillon/i)).toBeInTheDocument();
    });

    expect(
      screen.getByText(/quelle fraction correspond à la figure/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/choix multiple/i)).toBeInTheDocument();
  });

  it("strips Apollo typenames from exam topic selections before draft generation", async () => {
    renderStepper([
      buildSubjectCatalogMock(),
      buildQuarterAvailabilityMock({
        quarters: [
          {
            quarterKey: "Q1",
            isSelectable: true,
            qualifyingTopicCount: 3,
            requiredTopicCount: 3,
            selectedTopics: [
              {
                topicId: "quarter-q1-topic-1",
                nameEn: "Numbers",
                nameFr: "Nombres",
                gradeLevels: [4],
                subject: "Mathématiques",
                region: Region.QC,
                parentTopicId: "topic-math-root",
                availableQuestionCount: 4,
                requiredQuestionCount: 0,
                isSelectable: true,
                hasInferredCoverage: false,
              },
              {
                topicId: "quarter-q1-topic-2",
                nameEn: "Measurement",
                nameFr: "Mesure",
                gradeLevels: [4],
                subject: "Mathématiques",
                region: Region.QC,
                parentTopicId: "topic-math-root",
                availableQuestionCount: 4,
                requiredQuestionCount: 0,
                isSelectable: true,
                hasInferredCoverage: false,
              },
              {
                topicId: "quarter-q1-topic-3",
                nameEn: "Geometry",
                nameFr: "Géométrie",
                gradeLevels: [4],
                subject: "Mathématiques",
                region: Region.QC,
                parentTopicId: "topic-math-root",
                availableQuestionCount: 4,
                requiredQuestionCount: 0,
                isSelectable: true,
                hasInferredCoverage: false,
              },
            ],
            topicSelections: [
              {
                __typename: "TopicSelection",
                topicId: "quarter-q1-topic-1",
                numQuestions: 2,
                difficulty: DifficultyLevel.MEDIUM,
              },
              {
                __typename: "TopicSelection",
                topicId: "quarter-q1-topic-2",
                numQuestions: 2,
                difficulty: DifficultyLevel.MEDIUM,
              },
              {
                __typename: "TopicSelection",
                topicId: "quarter-q1-topic-3",
                numQuestions: 2,
                difficulty: DifficultyLevel.MEDIUM,
              },
            ],
          },
          {
            quarterKey: "Q2",
            isSelectable: false,
            qualifyingTopicCount: 0,
            requiredTopicCount: 3,
            selectedTopics: [],
            topicSelections: [],
          },
          {
            quarterKey: "Q3",
            isSelectable: false,
            qualifyingTopicCount: 0,
            requiredTopicCount: 3,
            selectedTopics: [],
            topicSelections: [],
          },
          {
            quarterKey: "Q4",
            isSelectable: false,
            qualifyingTopicCount: 0,
            requiredTopicCount: 3,
            selectedTopics: [],
            topicSelections: [],
          },
        ],
      }),
      buildExamGenerateMock(),
    ]);

    await openTypeStep();
    fireEvent.click(screen.getByRole("button", { name: /^examen$/i }));

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /^t1$/i })).toBeEnabled();
    });

    fireEvent.click(screen.getByRole("button", { name: /^t1$/i }));
    fireEvent.click(screen.getByRole("button", { name: /suivant/i }));
    fireEvent.click(
      screen.getByRole("button", { name: /générer le brouillon/i }),
    );

    await waitFor(() => {
      expect(screen.getByText(/relisez le brouillon/i)).toBeInTheDocument();
    });
  });

  it("locks tests to short duration and resets stale long exam duration before generation", async () => {
    renderStepper([
      buildSubjectCatalogMock(),
      buildQuarterAvailabilityMock(),
      buildQuarterAvailabilityMock({
        duration: Duration.LONG,
      }),
      buildTopicQueryMock(),
      buildGenerateMock(),
    ]);

    await openTypeStep();
    fireEvent.click(screen.getByRole("button", { name: /^examen$/i }));

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /^t1$/i })).toBeEnabled();
    });

    fireEvent.click(screen.getByRole("button", { name: /^t1$/i }));
    fireEvent.click(screen.getByRole("button", { name: /suivant/i }));
    fireEvent.click(screen.getByRole("button", { name: /longue/i }));
    fireEvent.click(screen.getByRole("button", { name: /retour/i }));
    fireEvent.click(screen.getByRole("button", { name: /^test$/i }));

    await waitFor(() => {
      expect(
        screen.getByRole("option", { name: /mathématiques/i }),
      ).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/matière/i), {
      target: { value: "Mathématiques" },
    });

    await waitFor(() => {
      expect(
        screen.getByRole("option", { name: /fractions/i }),
      ).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/thème/i), {
      target: { value: "topic-math-fractions" },
    });
    fireEvent.click(screen.getByRole("button", { name: /suivant/i }));

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /générer le brouillon/i }),
      ).toBeEnabled();
      expect(
        screen.queryByRole("button", { name: /longue/i }),
      ).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: /courte/i })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
    });

    fireEvent.click(
      screen.getByRole("button", { name: /générer le brouillon/i }),
    );

    await waitFor(() => {
      expect(screen.getByText(/relisez le brouillon/i)).toBeInTheDocument();
    });
  });

  it("changing difficulty clears a previously selected topic that is no longer selectable", async () => {
    renderStepper([
      buildSubjectCatalogMock(),
      buildTopicQueryMock(),
      buildSubjectCatalogMock({
        difficulty: DifficultyLevel.HARD,
        subjects: [
          {
            subject: "Mathématiques",
            nameEn: "Mathematics",
            nameFr: "Mathématiques",
            availableTopicCount: 1,
            availableQuestionCount: 4,
            isSelectable: true,
            isExamEligible: true,
            hasInferredCoverage: false,
          },
        ],
      }),
      buildTopicQueryMock({
        difficulty: DifficultyLevel.HARD,
        topics: [
          {
            topicId: "topic-math-fractions",
            nameEn: "Fractions",
            nameFr: "Fractions",
            gradeLevels: [4],
            subject: "Mathématiques",
            region: Region.QC,
            parentTopicId: "topic-math-root",
            availableQuestionCount: 4,
            requiredQuestionCount: 6,
            isSelectable: false,
            hasInferredCoverage: false,
          },
        ],
      }),
    ]);

    await reachConfigureStep();
    fireEvent.click(screen.getByRole("button", { name: /difficile/i }));

    await waitFor(() => {
      expect(
        screen.getByText(
          /la sélection précédente n'est plus disponible pour cette difficulté ou cette durée/i,
        ),
      ).toBeInTheDocument();
    });

    expect(
      screen.getByRole("button", { name: /générer le brouillon/i }),
    ).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: /retour/i }));

    await waitFor(() => {
      expect(
        (screen.getByLabelText(/matière/i) as HTMLSelectElement).value,
      ).toBe("Mathématiques");
      expect((screen.getByLabelText(/thème/i) as HTMLSelectElement).value).toBe(
        "",
      );
    });
  });

  it("disables non-qualifying exam quarters from the backend availability query", async () => {
    renderStepper([buildSubjectCatalogMock(), buildQuarterAvailabilityMock()]);

    await openTypeStep();
    fireEvent.click(screen.getByRole("button", { name: /^examen$/i }));

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /^t2$/i })).toBeDisabled();
      expect(screen.getByRole("button", { name: /^t1$/i })).toBeEnabled();
    });
  });

  it("refreshes quarter availability when the parent switches students in exam mode", async () => {
    const multiStudentSession = {
      ...session,
      studentCount: 2,
      students: [
        ...session.students,
        {
          studentId: "student-456",
          name: "Lyna",
          dob: new Date("2015-09-01"),
          grade: 5,
        },
      ],
    };

    renderStepper(
      [
        buildSubjectCatalogMock({ grade: 4 }),
        buildQuarterAvailabilityMock({ grade: 4 }),
        buildSubjectCatalogMock({
          grade: 5,
          subjects: [
            {
              subject: "Français",
              nameEn: "French",
              nameFr: "Français",
              availableTopicCount: 0,
              availableQuestionCount: 0,
              isSelectable: false,
              isExamEligible: true,
              hasInferredCoverage: false,
            },
          ],
        }),
        buildQuarterAvailabilityMock({
          grade: 5,
          quarters: [
            {
              quarterKey: "Q1",
              isSelectable: false,
              qualifyingTopicCount: 0,
              requiredTopicCount: 3,
              selectedTopics: [],
              topicSelections: [],
            },
            {
              quarterKey: "Q2",
              isSelectable: true,
              qualifyingTopicCount: 3,
              requiredTopicCount: 3,
              selectedTopics: [
                {
                  topicId: "quarter-q2-topic-1",
                  nameEn: "Reading",
                  nameFr: "Lecture",
                  gradeLevels: [5],
                  subject: "Français",
                  region: Region.QC,
                  parentTopicId: "topic-fr-root",
                  availableQuestionCount: 4,
                  requiredQuestionCount: 0,
                  isSelectable: true,
                  hasInferredCoverage: false,
                },
                {
                  topicId: "quarter-q2-topic-2",
                  nameEn: "Writing",
                  nameFr: "Écriture",
                  gradeLevels: [5],
                  subject: "Français",
                  region: Region.QC,
                  parentTopicId: "topic-fr-root",
                  availableQuestionCount: 4,
                  requiredQuestionCount: 0,
                  isSelectable: true,
                  hasInferredCoverage: false,
                },
                {
                  topicId: "quarter-q2-topic-3",
                  nameEn: "Grammar",
                  nameFr: "Grammaire",
                  gradeLevels: [5],
                  subject: "Français",
                  region: Region.QC,
                  parentTopicId: "topic-fr-root",
                  availableQuestionCount: 4,
                  requiredQuestionCount: 0,
                  isSelectable: true,
                  hasInferredCoverage: false,
                },
              ],
              topicSelections: [
                {
                  topicId: "quarter-q2-topic-1",
                  numQuestions: 2,
                  difficulty: DifficultyLevel.MEDIUM,
                },
                {
                  topicId: "quarter-q2-topic-2",
                  numQuestions: 2,
                  difficulty: DifficultyLevel.MEDIUM,
                },
                {
                  topicId: "quarter-q2-topic-3",
                  numQuestions: 2,
                  difficulty: DifficultyLevel.MEDIUM,
                },
              ],
            },
            {
              quarterKey: "Q3",
              isSelectable: false,
              qualifyingTopicCount: 0,
              requiredTopicCount: 3,
              selectedTopics: [],
              topicSelections: [],
            },
            {
              quarterKey: "Q4",
              isSelectable: false,
              qualifyingTopicCount: 0,
              requiredTopicCount: 3,
              selectedTopics: [],
              topicSelections: [],
            },
          ],
        }),
      ],
      multiStudentSession,
    );

    fireEvent.click(screen.getByRole("button", { name: /camille/i }));
    fireEvent.click(screen.getByRole("button", { name: /suivant/i }));
    fireEvent.click(screen.getByRole("button", { name: /^examen$/i }));

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /^t1$/i })).toBeEnabled();
    });

    fireEvent.click(screen.getByRole("button", { name: /retour/i }));
    fireEvent.click(screen.getByRole("button", { name: /lyna/i }));
    fireEvent.click(screen.getByRole("button", { name: /suivant/i }));

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /^t1$/i })).toBeDisabled();
      expect(screen.getByRole("button", { name: /^t2$/i })).toBeEnabled();
    });
  });

  it("confirms the draft and downloads the assessment bundle", async () => {
    renderStepper([
      buildSubjectCatalogMock(),
      buildTopicQueryMock(),
      buildGenerateMock(),
      buildConfirmMock(),
    ]);

    await reachConfigureStep();
    fireEvent.click(
      screen.getByRole("button", { name: /générer le brouillon/i }),
    );

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /passer à la confirmation/i }),
      ).toBeInTheDocument();
    });

    fireEvent.click(
      screen.getByRole("button", { name: /passer à la confirmation/i }),
    );
    fireEvent.click(
      screen.getByRole("button", { name: /confirmer l'évaluation/i }),
    );

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /télécharger la trousse/i }),
      ).toBeInTheDocument();
    });

    fireEvent.click(
      screen.getByRole("button", { name: /télécharger la trousse/i }),
    );

    await waitFor(() => {
      expect(downloadAssessmentBundle).toHaveBeenCalledWith({
        examId: "018f77f8-9b08-7bbf-bd0a-2285ec4878a1",
        downloadBundleUrl:
          "/exams/018f77f8-9b08-7bbf-bd0a-2285ec4878a1/download-bundle",
      });
    });
  });
});
