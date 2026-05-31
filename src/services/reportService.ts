import type { DashboardRecommendations, ModelRecommendation, LeaderboardEntryV2, ServiceResult } from "@/types";

export async function getRecommendations(): Promise<ServiceResult<DashboardRecommendations>> {
  try {
    const res = await fetch("/api/recommendations");
    const data = await res.json();
    if (!res.ok) return { data: null, error: data.error ?? "Failed" };
    return { data: data.recommendations, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : "Failed" };
  }
}

export async function getLeaderboardV2(filters?: {
  provider?: string;
}): Promise<ServiceResult<{ leaderboard: LeaderboardEntryV2[]; recommendations: ModelRecommendation[] }>> {
  try {
    const params = new URLSearchParams({ v2: "true" });
    if (filters?.provider) params.set("provider", filters.provider);
    const res = await fetch(`/api/leaderboard?${params}`);
    const data = await res.json();
    if (!res.ok) return { data: null, error: data.error ?? "Failed" };
    return { data, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : "Failed" };
  }
}

export function downloadExperimentReport(experimentId: string, format: "csv" | "pdf" = "csv") {
  window.open(`/api/experiments/${experimentId}/report?format=${format}`, "_blank");
}
