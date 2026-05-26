import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MockedProvider } from "@apollo/client/testing/react";
import {
  DifficultyLevel,
  Duration,
  ExamStatus,
  ExamType,
  LanguagePreference,
  Region,
  email,
  parentId,
} from "@e-learning/types";
import { AssessmentArchiveList } from "@/components/exam-generation/AssessmentArchiveList";
import { GET_EXAMS_BY_PARENT_QUERY } from "@/lib/exam-generation/graphql";

const downloadAssessmentBundle = jest.fn();

jest.mock("@/lib/exam-generation/download", () => ({
  downloadAssessmentBundle: (...args: unknown[]) =>
    downloadAssessmentBundle(...args),
}));

const session = {
  isAuthenticated: true,
  studentCount: 2,
  students: [
    {
      studentId: "student-123",
      name: "Camille",
      dob: new Date("2016-09-01"),
      grade: 4,
    },
    {
      studentId: "student-456",
      name: "Noah",
      dob: new Date("2015-03-10"),
      grade: 5,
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

function buildArchiveExam(overrides: Partial<Record<string, unknown>> = {}) {
  return {
    __typename: "Exam",
    examId: "018f77f8-9b08-7bbf-bd0a-2285ec4878a1",
    parentId: session.parent.parentId,
    studentId: "student-123",
    status: ExamStatus.MOCK_DOWNLOADED,
    seed: "seed-123",
    idempotencyKey: "a".repeat(64),
    createdAt: "2026-05-24T10:00:00.000Z",
    confirmedAt: "2026-05-24T10:03:00.000Z",
    mockDownloadedAt: "2026-05-24T10:05:00.000Z",
    downloadBundleUrl:
      "/exams/018f77f8-9b08-7bbf-bd0a-2285ec4878a1/download-bundle",
    config: {
      __typename: "ExamConfiguration",
      examType: ExamType.EXAM,
      duration: Duration.SHORT,
      topicSelections: [
        {
          __typename: "TopicSelection",
          topicId: "topic-1",
          numQuestions: 3,
          difficulty: DifficultyLevel.MEDIUM,
        },
      ],
    },
    draftQuestions: [],
    ...overrides,
  };
}

function renderArchive(
  mocks: readonly unknown[],
  onCreateAssessment = jest.fn(),
) {
  return render(
    <MockedProvider mocks={mocks} addTypename={false}>
      <AssessmentArchiveList
        lang="fr"
        onCreateAssessment={onCreateAssessment}
        onToast={jest.fn()}
        session={session}
      />
    </MockedProvider>,
  );
}

describe("AssessmentArchiveList", () => {
  beforeEach(() => {
    downloadAssessmentBundle.mockReset();
    downloadAssessmentBundle.mockResolvedValue({ filename: "assessment_bundle.zip" });
  });

  it("renders the empty state when the parent has no assessments yet", async () => {
    const createAssessment = jest.fn();
    const emptyMock = {
      request: {
        query: GET_EXAMS_BY_PARENT_QUERY,
        variables: {
          parentId: session.parent.parentId,
          limit: 10,
          offset: 0,
        },
      },
      result: {
        data: {
          getExamsByParent: [],
        },
      },
    };

    renderArchive([emptyMock], createAssessment);

    await waitFor(() => {
      expect(
        screen.getByText(/aucune évaluation pour le moment/i),
      ).toBeInTheDocument();
    });

    fireEvent.click(
      screen.getByRole("button", { name: /créer une évaluation/i }),
    );
    expect(createAssessment).toHaveBeenCalledTimes(1);
  });

  it("renders archived exams and downloads a bundle", async () => {
    const listMock = {
      request: {
        query: GET_EXAMS_BY_PARENT_QUERY,
        variables: {
          parentId: session.parent.parentId,
          limit: 10,
          offset: 0,
        },
      },
      result: {
        data: {
          getExamsByParent: [buildArchiveExam()],
        },
      },
    };

    renderArchive([listMock]);

    await waitFor(() => {
      expect(screen.getByText(/camille/i)).toBeInTheDocument();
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

  it("loads more archive rows when another page is available", async () => {
    const firstPage = Array.from({ length: 10 }, (_, index) =>
      buildArchiveExam({
        examId: `018f77f8-9b08-7bbf-bd0a-2285ec4878${index}`,
        studentId: "student-123",
      }),
    );
    const firstPageMock = {
      request: {
        query: GET_EXAMS_BY_PARENT_QUERY,
        variables: {
          parentId: session.parent.parentId,
          limit: 10,
          offset: 0,
        },
      },
      result: {
        data: {
          getExamsByParent: firstPage,
        },
      },
    };
    const secondPageMock = {
      request: {
        query: GET_EXAMS_BY_PARENT_QUERY,
        variables: {
          parentId: session.parent.parentId,
          limit: 10,
          offset: 10,
        },
      },
      result: {
        data: {
          getExamsByParent: [
            buildArchiveExam({
              examId: "018f77f8-9b08-7bbf-bd0a-2285ec4878ff",
              studentId: "student-456",
            }),
          ],
        },
      },
    };

    renderArchive([firstPageMock, secondPageMock]);

    await waitFor(() => {
      expect(screen.getAllByText(/camille/i)).toHaveLength(10);
    });

    fireEvent.click(screen.getByRole("button", { name: /charger plus/i }));

    await waitFor(() => {
      expect(screen.getByText(/noah/i)).toBeInTheDocument();
    });
  });
});
