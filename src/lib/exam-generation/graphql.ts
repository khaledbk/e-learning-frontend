import { gql } from "@apollo/client";
import {
  DifficultyLevel,
  Duration,
  ExamStatus,
  ExamType,
  QuestionType,
} from "@e-learning/types";

export interface TopicSelectionInput {
  topicId: string;
  numQuestions: number;
  difficulty: DifficultyLevel;
}

export interface ExamConfigurationRecord {
  topicSelections: TopicSelectionInput[];
  examType: ExamType;
  duration: Duration;
}

export interface TopicRecord {
  topicId: string;
  nameEn: string;
  nameFr: string;
  gradeLevels: number[];
  subject: string;
  region: string;
  parentTopicId?: string | null;
  availableQuestionCount: number;
  requiredQuestionCount: number;
  isSelectable: boolean;
  hasInferredCoverage: boolean;
}

export interface SubjectCatalogRecord {
  subject: string;
  nameEn: string;
  nameFr: string;
  availableTopicCount: number;
  availableQuestionCount: number;
  isSelectable: boolean;
  isExamEligible: boolean;
  hasInferredCoverage: boolean;
}

export interface ExamQuarterAvailabilityRecord {
  quarterKey: "Q1" | "Q2" | "Q3" | "Q4";
  isSelectable: boolean;
  qualifyingTopicCount: number;
  requiredTopicCount: number;
  selectedTopics: TopicRecord[];
  topicSelections: TopicSelectionInput[];
}

export interface QuestionRecord {
  questionId: string;
  topicId: string;
  type: QuestionType;
  difficulty: DifficultyLevel;
  duration: Duration;
  textFr: string;
  textEn: string;
  optionsFr: string[];
  optionsEn: string[];
  correctAnswerIndex: number;
}

export interface ExamQuestionRecord {
  questionId: string;
  orderInExam: number;
  question: QuestionRecord;
}

export interface ExamRecord {
  examId: string;
  parentId: string;
  studentId: string;
  status: ExamStatus;
  config: ExamConfigurationRecord;
  seed: string;
  idempotencyKey: string;
  draftQuestions: ExamQuestionRecord[];
  createdAt: string;
  confirmedAt?: string | null;
  mockDownloadedAt?: string | null;
  downloadBundleUrl?: string | null;
  mockPdfUrl?: string | null;
}

export interface ExamPayloadRecord {
  exam: ExamRecord;
}

export interface GenerateExamDraftMutationData {
  generateExamDraft: ExamPayloadRecord;
}

export interface ConfirmExamMutationData {
  confirmExam: ExamPayloadRecord;
}

export interface ReconfigureAndRegenerateMutationData {
  reconfigureAndRegenerate: ExamPayloadRecord;
}

export interface GetExamsByParentQueryData {
  getExamsByParent: ExamRecord[];
}

export interface GetTopicsByGradeAndSubjectQueryData {
  getTopicsByGradeAndSubject: TopicRecord[];
}

export interface GetSubjectCatalogByGradeAndRegionQueryData {
  getSubjectCatalogByGradeAndRegion: SubjectCatalogRecord[];
}

export interface GetExamQuarterAvailabilityByGradeAndRegionQueryData {
  getExamQuarterAvailabilityByGradeAndRegion: ExamQuarterAvailabilityRecord[];
}

export interface GenerateExamDraftMutationVariables {
  input: {
    studentId: string;
    idempotencyKey: string;
    config: {
      topicSelections: TopicSelectionInput[];
      examType: ExamType;
      duration: Duration;
    };
  };
}

export interface ConfirmExamMutationVariables {
  input: {
    examId: string;
  };
}

export interface ReconfigureAndRegenerateMutationVariables {
  input: {
    examId: string;
    idempotencyKey: string;
    config: {
      topicSelections: TopicSelectionInput[];
      examType: ExamType;
      duration: Duration;
    };
  };
}

export interface GetExamsByParentQueryVariables {
  parentId: string;
  limit: number;
  offset: number;
}

export interface GetTopicsByGradeAndSubjectQueryVariables {
  grade: number;
  subject: string;
  region: string;
  difficulty: DifficultyLevel;
  duration: Duration;
}

export interface GetSubjectCatalogByGradeAndRegionQueryVariables {
  grade: number;
  region: string;
  difficulty: DifficultyLevel;
  duration: Duration;
}

export interface GetExamQuarterAvailabilityByGradeAndRegionQueryVariables {
  grade: number;
  region: string;
  difficulty: DifficultyLevel;
  duration: Duration;
}

export const EXAM_FIELDS_FRAGMENT = gql`
  fragment ExamFields on Exam {
    examId
    parentId
    studentId
    status
    seed
    idempotencyKey
    createdAt
    confirmedAt
    mockDownloadedAt
    downloadBundleUrl
    mockPdfUrl
    config {
      examType
      duration
      topicSelections {
        topicId
        numQuestions
        difficulty
      }
    }
    draftQuestions {
      questionId
      orderInExam
      question {
        questionId
        topicId
        type
        difficulty
        duration
        textFr
        textEn
        optionsFr
        optionsEn
        correctAnswerIndex
      }
    }
  }
`;

export const GENERATE_EXAM_DRAFT_MUTATION = gql`
  mutation GenerateExamDraft($input: GenerateExamDraftInput!) {
    generateExamDraft(input: $input) {
      exam {
        ...ExamFields
      }
    }
  }
  ${EXAM_FIELDS_FRAGMENT}
`;

export const CONFIRM_EXAM_MUTATION = gql`
  mutation ConfirmExam($input: ConfirmExamInput!) {
    confirmExam(input: $input) {
      exam {
        ...ExamFields
      }
    }
  }
  ${EXAM_FIELDS_FRAGMENT}
`;

export const RECONFIGURE_AND_REGENERATE_MUTATION = gql`
  mutation ReconfigureAndRegenerate($input: ReconfigureAndRegenerateInput!) {
    reconfigureAndRegenerate(input: $input) {
      exam {
        ...ExamFields
      }
    }
  }
  ${EXAM_FIELDS_FRAGMENT}
`;

export const GET_EXAMS_BY_PARENT_QUERY = gql`
  query GetExamsByParent($parentId: String!, $limit: Int!, $offset: Int!) {
    getExamsByParent(parentId: $parentId, limit: $limit, offset: $offset) {
      ...ExamFields
    }
  }
  ${EXAM_FIELDS_FRAGMENT}
`;

export const GET_TOPICS_BY_GRADE_AND_SUBJECT_QUERY = gql`
  query GetTopicsByGradeAndSubject(
    $grade: Int!
    $subject: String!
    $region: String!
    $difficulty: DifficultyLevel!
    $duration: Duration!
  ) {
    getTopicsByGradeAndSubject(
      grade: $grade
      subject: $subject
      region: $region
      difficulty: $difficulty
      duration: $duration
    ) {
      topicId
      nameEn
      nameFr
      gradeLevels
      subject
      region
      parentTopicId
      availableQuestionCount
      requiredQuestionCount
      isSelectable
      hasInferredCoverage
    }
  }
`;

export const GET_SUBJECT_CATALOG_BY_GRADE_AND_REGION_QUERY = gql`
  query GetSubjectCatalogByGradeAndRegion(
    $grade: Int!
    $region: String!
    $difficulty: DifficultyLevel!
    $duration: Duration!
  ) {
    getSubjectCatalogByGradeAndRegion(
      grade: $grade
      region: $region
      difficulty: $difficulty
      duration: $duration
    ) {
      subject
      nameEn
      nameFr
      availableTopicCount
      availableQuestionCount
      isSelectable
      isExamEligible
      hasInferredCoverage
    }
  }
`;

export const GET_EXAM_QUARTER_AVAILABILITY_BY_GRADE_AND_REGION_QUERY = gql`
  query GetExamQuarterAvailabilityByGradeAndRegion(
    $grade: Int!
    $region: String!
    $difficulty: DifficultyLevel!
    $duration: Duration!
  ) {
    getExamQuarterAvailabilityByGradeAndRegion(
      grade: $grade
      region: $region
      difficulty: $difficulty
      duration: $duration
    ) {
      quarterKey
      isSelectable
      qualifyingTopicCount
      requiredTopicCount
      selectedTopics {
        topicId
        nameEn
        nameFr
        gradeLevels
        subject
        region
        parentTopicId
        availableQuestionCount
        requiredQuestionCount
        isSelectable
        hasInferredCoverage
      }
      topicSelections {
        topicId
        numQuestions
        difficulty
      }
    }
  }
`;
