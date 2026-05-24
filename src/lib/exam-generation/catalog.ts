import { DifficultyLevel, Duration } from "@e-learning/types";
import type {
  TopicRecord,
  TopicSelectionInput,
} from "@/lib/exam-generation/graphql";

export const EXAM_SUBJECTS = [
  "Français",
  "Mathématiques",
  "Science et technologie",
  "Géographie, Histoire et Citoyenneté",
  "Anglais",
] as const;

export const TEST_SUBJECTS = [
  "Français",
  "Mathématiques",
  "Science et technologie",
  "Géographie, Histoire et Citoyenneté",
  "Anglais",
  "Arts",
  "Éducation physique et à la santé",
] as const;

export const EXAM_QUARTERS = ["Q1", "Q2", "Q3", "Q4"] as const;

export type ExamQuarter = (typeof EXAM_QUARTERS)[number];

export function normalizeSubjectToKey(subject: string): string {
  return subject
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

export function deduplicateTopics(
  topics: readonly TopicRecord[],
): TopicRecord[] {
  const uniqueTopics = new Map<string, TopicRecord>();

  for (const topic of topics) {
    if (!uniqueTopics.has(topic.topicId)) {
      uniqueTopics.set(topic.topicId, topic);
    }
  }

  return [...uniqueTopics.values()].sort((left, right) =>
    left.nameFr.localeCompare(right.nameFr, "fr"),
  );
}

export function getLocalizedTopicName(
  topic: TopicRecord,
  lang: "fr" | "en",
): string {
  return lang === "fr" ? topic.nameFr : topic.nameEn;
}

export function getTargetQuestionCount(duration: Duration): number {
  switch (duration) {
    case Duration.LONG:
      return 10;
    case Duration.MEDIUM:
      return 8;
    case Duration.SHORT:
    default:
      return 6;
  }
}

export function getQuarterTopics(
  topics: readonly TopicRecord[],
  quarter: ExamQuarter,
  targetTopicCount: number,
): TopicRecord[] {
  if (topics.length === 0) {
    return [];
  }

  const sortedTopics = deduplicateTopics(topics);
  const quarterIndex = EXAM_QUARTERS.indexOf(quarter);
  const bucketSize = Math.max(
    1,
    Math.ceil(sortedTopics.length / EXAM_QUARTERS.length),
  );
  const start = Math.min(
    quarterIndex * bucketSize,
    Math.max(sortedTopics.length - 1, 0),
  );
  const bucket = sortedTopics.slice(start, start + bucketSize);
  const fallbackBucket = bucket.length > 0 ? bucket : sortedTopics;

  return fallbackBucket.slice(0, Math.max(1, targetTopicCount));
}

export function buildTopicSelections(
  topics: readonly TopicRecord[],
  difficulty: DifficultyLevel,
  duration: Duration,
): TopicSelectionInput[] {
  if (topics.length === 0) {
    return [];
  }

  const targetQuestionCount = getTargetQuestionCount(duration);
  const boundedTopics = topics.slice(
    0,
    Math.max(1, Math.min(topics.length, 4)),
  );
  const baseQuestions = Math.max(
    1,
    Math.floor(targetQuestionCount / boundedTopics.length),
  );
  let remainder = Math.max(
    0,
    targetQuestionCount - baseQuestions * boundedTopics.length,
  );

  return boundedTopics.map((topic) => {
    const bonusQuestion = remainder > 0 ? 1 : 0;
    remainder = Math.max(0, remainder - 1);

    return {
      topicId: topic.topicId,
      numQuestions: baseQuestions + bonusQuestion,
      difficulty,
    };
  });
}

export function getQuestionOptions(
  optionsFr: readonly string[],
  optionsEn: readonly string[],
  lang: "fr" | "en",
): readonly string[] {
  return lang === "fr" ? optionsFr : optionsEn;
}

export function getQuestionText(
  textFr: string,
  textEn: string,
  lang: "fr" | "en",
): string {
  return lang === "fr" ? textFr : textEn;
}
