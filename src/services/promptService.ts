import type { PromptOptimizeRequest, ServiceResult } from "@/types";

export async function optimizePrompt(req: PromptOptimizeRequest) {
  try {
    const res = await fetch("/api/prompt/optimize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req),
    });
    const data = await res.json();
    if (!res.ok) return { data: null, error: data.error ?? "Optimization failed" };
    return { data, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : "Optimization failed" };
  }
}

export async function getOptimizationHistory(): Promise<ServiceResult<unknown[]>> {
  try {
    const res = await fetch("/api/prompt/optimize");
    const data = await res.json();
    if (!res.ok) return { data: null, error: data.error ?? "Failed" };
    return { data: data.history, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : "Failed" };
  }
}
