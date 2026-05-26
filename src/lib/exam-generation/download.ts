import { getCorrelationId } from "@/lib/correlation-id";

function getBackendBaseUrl(): string {
  const endpoint =
    process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT ?? "http://localhost:3000/graphql";

  return endpoint.replace(/\/graphql\/?$/, "");
}

function resolveDownloadUrl(
  examId: string,
  downloadBundleUrl?: string | null,
): string {
  if (!downloadBundleUrl) {
    return `${getBackendBaseUrl()}/exams/${examId}/download-bundle`;
  }

  if (
    downloadBundleUrl.startsWith("http://") ||
    downloadBundleUrl.startsWith("https://")
  ) {
    return downloadBundleUrl;
  }

  return `${getBackendBaseUrl()}${downloadBundleUrl.startsWith("/") ? "" : "/"}${downloadBundleUrl}`;
}

function getFilenameFromDisposition(
  headerValue: string | null,
  examId: string,
): string {
  if (!headerValue) {
    return `assessment_bundle_${examId}.zip`;
  }

  const filenameMatch = headerValue.match(/filename="?([^";]+)"?/i);
  return filenameMatch?.[1] ?? `assessment_bundle_${examId}.zip`;
}

function triggerBrowserDownload(blob: Blob, filename: string): void {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.style.display = "none";
  document.body.append(anchor);
  anchor.click();
  anchor.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(objectUrl);
  }, 0);
}

export async function downloadAssessmentBundle(input: {
  examId: string;
  downloadBundleUrl?: string | null;
}): Promise<{ filename: string }> {
  const response = await fetch(
    resolveDownloadUrl(input.examId, input.downloadBundleUrl),
    {
      credentials: "include",
      headers: {
        "x-correlation-id": getCorrelationId(),
      },
    },
  );

  if (!response.ok) {
    throw new Error(`Download failed with status ${response.status}`);
  }

  const filename = getFilenameFromDisposition(
    response.headers.get("content-disposition"),
    input.examId,
  );
  const fileBlob = await response.blob();
  triggerBrowserDownload(fileBlob, filename);

  return { filename };
}
