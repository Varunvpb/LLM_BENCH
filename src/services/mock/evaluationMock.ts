import type {
  ExperimentResult,
  Response,
  ActivityLog,
  LeaderboardEntry,
  DashboardStats,
  ServiceResult,
} from "@/types";
import {
  mockResults,
  mockResponses,
  mockActivityLogs,
  mockLeaderboard,
} from "@/mock/results";
import { mockExperiments } from "@/mock/experiments";
import { delay } from "@/lib/utils";

export async function mockGetResultsByExperiment(
  experimentId: string
): Promise<ServiceResult<ExperimentResult[]>> {
  await delay(400);
  const filtered = mockResults.filter((r) => r.experimentId === experimentId);
  return { data: filtered, error: null };
}

export async function mockGetResponsesByExperiment(
  experimentId: string
): Promise<ServiceResult<Response[]>> {
  await delay(400);
  const filtered = mockResponses.filter((r) => r.experimentId === experimentId);
  return { data: filtered, error: null };
}

export async function mockGetLeaderboard(): Promise<ServiceResult<LeaderboardEntry[]>> {
  await delay(500);
  return { data: [...mockLeaderboard], error: null };
}

export async function mockGetActivityLogs(
  userId?: string,
  limit = 10
): Promise<ServiceResult<ActivityLog[]>> {
  await delay(400);
  const filtered = userId
    ? mockActivityLogs.filter((a) => a.userId === userId)
    : mockActivityLogs;
  return {
    data: filtered
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, limit),
    error: null,
  };
}

export async function mockGetDashboardStats(
  userId?: string
): Promise<ServiceResult<DashboardStats>> {
  await delay(500);
  const exps = userId
    ? mockExperiments.filter((e) => e.userId === userId)
    : mockExperiments;
  const completedExps = exps.filter((e) => e.status === "Completed");
  const allModelIds = new Set<string>();
  exps.forEach((e) => e.modelIds.forEach((id) => allModelIds.add(id)));

  const activity = userId
    ? mockActivityLogs.filter((a) => a.userId === userId)
    : mockActivityLogs;

  return {
    data: {
      totalExperiments: exps.length,
      totalEvaluations: completedExps.length * 10,
      modelsCompared: allModelIds.size,
      recentActivity: activity
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 5),
    },
    error: null,
  };
}

export async function mockGetAggregateMetrics(): Promise<
  ServiceResult<{
    accuracy: number;
    latency: number;
    cost: number;
    questionsEvaluated: number;
  }>
> {
  await delay(400);
  const results = mockResults;
  if (results.length === 0) {
    return {
      data: { accuracy: 0, latency: 0, cost: 0, questionsEvaluated: 0 },
      error: null,
    };
  }
  const accuracy =
    results.reduce((sum, r) => sum + r.accuracy, 0) / results.length;
  const latency =
    results.reduce((sum, r) => sum + r.latency, 0) / results.length;
  const cost = results.reduce((sum, r) => sum + r.cost, 0);
  const questionsEvaluated = results.reduce(
    (sum, r) => sum + r.questionsEvaluated,
    0
  );
  return {
    data: { accuracy, latency, cost, questionsEvaluated },
    error: null,
  };
}

export async function mockGetAllResults(): Promise<ServiceResult<ExperimentResult[]>> {
  await delay(400);
  return { data: [...mockResults], error: null };
}
