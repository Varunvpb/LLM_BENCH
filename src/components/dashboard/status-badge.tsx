import type { ExperimentStatus } from "@/types";
import { Badge } from "@/components/ui/badge";

const statusVariants: Record<ExperimentStatus, "default" | "success" | "warning" | "error" | "info"> = {
  Pending: "warning",
  Running: "info",
  Completed: "success",
  Failed: "error",
};

export function StatusBadge({ status }: { status: ExperimentStatus }) {
  return <Badge variant={statusVariants[status]}>{status}</Badge>;
}

export function ProviderBadge({ provider }: { provider: string }) {
  const variant = provider === "OpenAI" ? "default" : "info";
  return <Badge variant={variant}>{provider}</Badge>;
}

export function DifficultyBadge({ difficulty }: { difficulty: string }) {
  const variants: Record<string, "success" | "warning" | "error"> = {
    Easy: "success",
    Medium: "warning",
    Hard: "error",
  };
  return <Badge variant={variants[difficulty] ?? "outline"}>{difficulty}</Badge>;
}
