"use client";

import { useEffect } from "react";
import type { AssessmentToastState } from "@/components/exam-generation/contracts";

interface AssessmentToastProps {
  toast: AssessmentToastState | null;
  onDismiss: () => void;
}

export function AssessmentToast({ toast, onDismiss }: AssessmentToastProps) {
  useEffect(() => {
    if (!toast) {
      return;
    }

    const timeoutId = window.setTimeout(
      onDismiss,
      toast.tone === "success" ? 3600 : 5200,
    );

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [onDismiss, toast]);

  if (!toast) {
    return null;
  }

  const toneClasses =
    toast.tone === "success"
      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
      : "border-red-200 bg-red-50 text-red-800";

  return (
    <div className="pointer-events-none fixed inset-x-4 top-24 z-40 flex justify-center lg:top-28">
      <div
        role={toast.tone === "error" ? "alert" : "status"}
        className={`pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-[22px] border px-4 py-3 shadow-card-lg ${toneClasses}`}
      >
        <p className="flex-1 font-body text-sm font-semibold leading-6">
          {toast.message}
        </p>
        {toast.actionLabel && toast.onAction ? (
          <button
            type="button"
            onClick={toast.onAction}
            className="rounded-full border border-current px-3 py-1.5 font-body text-xs font-semibold uppercase tracking-[0.16em]"
          >
            {toast.actionLabel}
          </button>
        ) : null}
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="rounded-full px-2 py-1 font-body text-xs font-bold uppercase tracking-[0.2em]"
        >
          OK
        </button>
      </div>
    </div>
  );
}
