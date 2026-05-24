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
  GET_TOPICS_BY_GRADE_AND_SUBJECT_QUERY,
  RECONFIGURE_AND_REGENERATE_MUTATION,
} from "@/lib/exam-generation/graphql";

jest.mock("@/lib/exam-generation/idempotency", () => ({
  createIdempotencyKey: jest.fn().mockResolvedValue("a".repeat(64)),
}));

const downloadMockPdf = jest.fn();

jest.mock("@/lib/exam-generation/download", () => ({
  downloadMockPdf: (...args: unknown[]) => downloadMockPdf(...args),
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

const topicQueryMock = {
  request: {
    query: GET_TOPICS_BY_GRADE_AND_SUBJECT_QUERY,
    variables: {
      grade: 4,
      region: Region.QC,
      subject: "Mathématiques",
    },
  },
  result: {
    data: {
      getTopicsByGradeAndSubject: [
        {
          topicId: "topic-math-fractions",
          nameEn: "Fractions",
          nameFr: "Fractions",
          gradeLevels: [4],
          subject: "Mathématiques",
          region: Region.QC,
          parentTopicId: null,
        },
      ],
    },
  },
};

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
          textFr: "Quelle fraction correspond a la figure ?",
          textEn: "Which fraction matches the figure?",
          optionsFr: ["1/2", "1/3", "1/4"],
          optionsEn: ["1/2", "1/3", "1/4"],
          correctAnswerIndex: 0,
        },
      },
      {
        questionId: "question-2",
        orderInExam: 2,
        question: {
          questionId: "question-2",
          topicId: "topic-math-fractions",
          type: QuestionType.MULTIPLE_CHOICE,
          difficulty: DifficultyLevel.MEDIUM,
          duration: Duration.SHORT,
          textFr: "Combien vaut un quart ?",
          textEn: "How much is one quarter?",
          optionsFr: ["25%", "50%", "75%"],
          optionsEn: ["25%", "50%", "75%"],
          correctAnswerIndex: 0,
        },
      },
      {
        questionId: "question-3",
        orderInExam: 3,
        question: {
          questionId: "question-3",
          topicId: "topic-math-fractions",
          type: QuestionType.MULTIPLE_CHOICE,
          difficulty: DifficultyLevel.MEDIUM,
          duration: Duration.SHORT,
          textFr: "Quelle fraction est la plus grande ?",
          textEn: "Which fraction is the largest?",
          optionsFr: ["1/5", "1/4", "1/3"],
          optionsEn: ["1/5", "1/4", "1/3"],
          correctAnswerIndex: 2,
        },
      },
    ],
    ...overrides,
  };
}

function renderStepper(mocks: readonly unknown[]) {
  return render(
    <MockedProvider mocks={mocks} addTypename={false}>
      <AssessmentStepper lang="fr" session={session} />
    </MockedProvider>,
  );
}

async function generateMathDraft() {
  fireEvent.click(screen.getByRole("button", { name: /camille/i }));
  fireEvent.click(screen.getByRole("button", { name: /suivant/i }));
  fireEvent.click(screen.getByRole("button", { name: /^test$/i }));

  fireEvent.change(screen.getByLabelText(/matière/i), {
    target: { value: "Mathématiques" },
  });

  await waitFor(() => {
    expect(
      screen.getByRole("option", { name: /fractions/i }),
    ).toBeInTheDocument();
  });

  fireEvent.change(screen.getByLabelText(/leçon/i), {
    target: { value: "topic-math-fractions" },
  });
  fireEvent.click(screen.getByRole("button", { name: /suivant/i }));
  fireEvent.click(
    screen.getByRole("button", { name: /générer le brouillon/i }),
  );
}

describe("AssessmentStepper", () => {
  beforeEach(() => {
    downloadMockPdf.mockReset();
    downloadMockPdf.mockResolvedValue({ filename: "exam.pdf" });
  });

  it("shows validation when the parent tries to continue without selecting a student", () => {
    renderStepper([]);

    fireEvent.click(screen.getByRole("button", { name: /suivant/i }));

    expect(
      screen.getByText(/sélectionnez d'abord un élève/i),
    ).toBeInTheDocument();
  });

  it("generates a draft for a test selection and shows the review step", async () => {
    const generateMock = {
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

    renderStepper([topicQueryMock, generateMock]);

    await generateMathDraft();

    await waitFor(() => {
      expect(screen.getByText(/relisez le brouillon/i)).toBeInTheDocument();
    });

    expect(
      screen.getByText(/quelle fraction correspond a la figure/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /reconfigurer/i }),
    ).toBeInTheDocument();
  });

  it("reconfigures the draft and refreshes the preview", async () => {
    const initialGenerateMock = {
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
    const reconfigureMock = {
      request: {
        query: RECONFIGURE_AND_REGENERATE_MUTATION,
        variables: {
          input: {
            examId: "018f77f8-9b08-7bbf-bd0a-2285ec4878a1",
            idempotencyKey: "a".repeat(64),
            config: {
              examType: ExamType.TEST,
              duration: Duration.SHORT,
              topicSelections: [
                {
                  topicId: "topic-math-fractions",
                  numQuestions: 6,
                  difficulty: DifficultyLevel.HARD,
                },
              ],
            },
          },
        },
      },
      result: {
        data: {
          reconfigureAndRegenerate: {
            exam: buildExamResult({
              draftQuestions: [
                {
                  questionId: "question-99",
                  orderInExam: 1,
                  question: {
                    questionId: "question-99",
                    topicId: "topic-math-fractions",
                    type: QuestionType.MULTIPLE_CHOICE,
                    difficulty: DifficultyLevel.HARD,
                    duration: Duration.SHORT,
                    textFr: "Nouvelle question difficile",
                    textEn: "New difficult question",
                    optionsFr: ["A", "B", "C"],
                    optionsEn: ["A", "B", "C"],
                    correctAnswerIndex: 1,
                  },
                },
              ],
            }),
          },
        },
      },
    };

    renderStepper([topicQueryMock, initialGenerateMock, reconfigureMock]);

    await generateMathDraft();
    await waitFor(() => {
      expect(screen.getByText(/relisez le brouillon/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /reconfigurer/i }));
    fireEvent.click(screen.getByRole("button", { name: /difficile/i }));
    fireEvent.click(
      screen.getByRole("button", { name: /régénérer le brouillon/i }),
    );

    await waitFor(() => {
      expect(
        screen.getByText(/nouvelle question difficile/i),
      ).toBeInTheDocument();
    });
  });

  it("confirms the draft and downloads the mock PDF", async () => {
    const generateMock = {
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
    const confirmMock = {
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
              mockPdfUrl:
                "/exams/018f77f8-9b08-7bbf-bd0a-2285ec4878a1/download-mock-pdf",
            }),
          },
        },
      },
    };

    renderStepper([topicQueryMock, generateMock, confirmMock]);

    await generateMathDraft();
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
        screen.getByRole("button", { name: /télécharger en pdf/i }),
      ).toBeInTheDocument();
    });

    fireEvent.click(
      screen.getByRole("button", { name: /télécharger en pdf/i }),
    );

    await waitFor(() => {
      expect(downloadMockPdf).toHaveBeenCalledWith({
        examId: "018f77f8-9b08-7bbf-bd0a-2285ec4878a1",
        mockPdfUrl:
          "/exams/018f77f8-9b08-7bbf-bd0a-2285ec4878a1/download-mock-pdf",
      });
    });
  });
});
