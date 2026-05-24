export interface AssessmentToastState {
  tone: "success" | "error";
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}
