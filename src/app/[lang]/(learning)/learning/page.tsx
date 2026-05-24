import type { AppLang } from "@/i18n";
import { AssessmentWorkbench } from "@/components/exam-generation/AssessmentWorkbench";

export default function LearningPage({
  params,
}: {
  params: { lang: AppLang };
}) {
  return <AssessmentWorkbench lang={params.lang} />;
}
