"use client";

import { useState } from "react";
import { Card } from "@/design-system";
import { useAuth } from "@/components/auth/AuthProvider";
import { AssessmentArchiveList } from "@/components/exam-generation/AssessmentArchiveList";
import { AssessmentStepper } from "@/components/exam-generation/AssessmentStepper";
import { AssessmentToast } from "@/components/exam-generation/AssessmentToast";
import type { AssessmentToastState } from "@/components/exam-generation/contracts";
import { getTranslator, type AppLang } from "@/i18n";

interface AssessmentWorkbenchProps {
  lang: AppLang;
}

export function AssessmentWorkbench({ lang }: AssessmentWorkbenchProps) {
  const t = getTranslator(lang);
  const { session } = useAuth();
  const [activeView, setActiveView] = useState<"create" | "archive">("create");
  const [archiveRefreshToken, setArchiveRefreshToken] = useState(0);
  const [toast, setToast] = useState<AssessmentToastState | null>(null);

  if (!session) {
    return null;
  }

  return (
    <section className="mx-auto h-[calc(100vh-88px)] w-full max-w-[1480px] overflow-hidden px-4 pb-4 pt-0 sm:px-6 lg:px-8">
      <div className="flex h-full min-h-0 flex-col">
        <div className="flex h-[96px] shrink-0 items-center justify-center sm:h-[104px]">
          <div className="inline-flex rounded-full border border-stone-200/80 bg-white/95 p-1 shadow-card-lg backdrop-blur-sm">
            {[
              ["create", t("ExamGeneration.mobileTabs.create")],
              ["archive", t("ExamGeneration.mobileTabs.archive")],
            ].map(([value, label]) => {
              const isActive = activeView === value;

              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveView(value as "create" | "archive")}
                  className={`min-h-[44px] rounded-full px-4 py-2 font-body text-sm font-semibold transition sm:px-5 ${
                    isActive
                      ? "bg-teal-700 text-white shadow-card-md"
                      : "text-slate-600 hover:text-teal-700"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="min-h-0 flex-1">
          {activeView === "create" ? (
            <Card
              variant="elevated"
              padding="lg"
              className="flex h-full min-h-0 w-full flex-col overflow-hidden border-stone-200/80 bg-white/94"
            >
              <AssessmentStepper
                lang={lang}
                onArchiveUpdated={() => {
                  setArchiveRefreshToken((currentValue) => currentValue + 1);
                }}
                onToast={setToast}
                session={session}
              />
            </Card>
          ) : (
            <Card
              variant="default"
              padding="lg"
              className="flex h-full min-h-0 w-full flex-col overflow-hidden border-stone-200/80 bg-white/94"
            >
              <AssessmentArchiveList
                lang={lang}
                onCreateAssessment={() => setActiveView("create")}
                onToast={setToast}
                refreshToken={archiveRefreshToken}
                session={session}
              />
            </Card>
          )}
        </div>

        <AssessmentToast toast={toast} onDismiss={() => setToast(null)} />
      </div>
    </section>
  );
}
