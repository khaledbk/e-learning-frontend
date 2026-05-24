"use client";

import { startTransition, useEffect, useState } from "react";
import { useApolloClient } from "@apollo/client/react";
import {
  GET_EXAMS_BY_PARENT_QUERY,
  type ExamRecord,
  type GetExamsByParentQueryData,
  type GetExamsByParentQueryVariables,
} from "@/lib/exam-generation/graphql";

interface UseExamsByParentOptions {
  parentId: string;
  refreshToken?: number;
  pageSize?: number;
}

export function useExamsByParent({
  parentId,
  refreshToken = 0,
  pageSize = 10,
}: UseExamsByParentOptions) {
  const client = useApolloClient();
  const [exams, setExams] = useState<ExamRecord[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  async function loadPage(offset: number, append: boolean) {
    if (append) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }

    try {
      const { data } = await client.query<
        GetExamsByParentQueryData,
        GetExamsByParentQueryVariables
      >({
        query: GET_EXAMS_BY_PARENT_QUERY,
        variables: {
          parentId,
          limit: pageSize,
          offset,
        },
        fetchPolicy: "network-only",
      });

      const nextExams = data?.getExamsByParent ?? [];

      startTransition(() => {
        setExams((currentExams) =>
          append ? [...currentExams, ...nextExams] : nextExams,
        );
        setHasMore(nextExams.length === pageSize);
        setError(null);
      });
    } catch (queryError) {
      startTransition(() => {
        setError(
          queryError instanceof Error
            ? queryError.message
            : "Unable to load assessments.",
        );

        if (!append) {
          setExams([]);
        }
      });
    } finally {
      if (append) {
        setLoadingMore(false);
      } else {
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    void loadPage(0, false);
  }, [client, pageSize, parentId, refreshToken]);

  return {
    exams,
    error,
    hasMore,
    loading,
    loadingMore,
    loadMore: async () => {
      if (loadingMore || !hasMore) {
        return;
      }

      await loadPage(exams.length, true);
    },
    reload: async () => {
      await loadPage(0, false);
    },
  };
}
