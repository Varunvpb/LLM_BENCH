import { isMockMode } from "@/lib/config";
import type {
  ExperimentResult,
  Response,
  ActivityLog,
  LeaderboardEntry,
  DashboardStats,
  ServiceResult,
} from "@/types";
import * as mock from "./mock/evaluationMock";
import * as supabase from "./supabase/evaluationSupabase";

export async function getResultsByExperiment(
  experimentId: string
): Promise<ServiceResult<ExperimentResult[]>> {
  return isMockMode()
    ? mock.mockGetResultsByExperiment(experimentId)
    : supabase.supabaseGetResultsByExperiment(experimentId);
}

export async function getResponsesByExperiment(
  experimentId: string
): Promise<ServiceResult<Response[]>> {
  return isMockMode()
    ? mock.mockGetResponsesByExperiment(experimentId)
    : supabase.supabaseGetResponsesByExperiment(experimentId);
}

export async function getLeaderboard(): Promise<ServiceResult<LeaderboardEntry[]>> {
  return isMockMode() ? mock.mockGetLeaderboard() : supabase.supabaseGetLeaderboard();
}

export async function getActivityLogs(
  userId: string,
  limit = 10
): Promise<ServiceResult<ActivityLog[]>> {
  return isMockMode()
    ? mock.mockGetActivityLogs(userId, limit)
    : supabase.supabaseGetActivityLogs(userId, limit);
}

export async function getDashboardStats(userId: string): Promise<ServiceResult<DashboardStats>> {
  return isMockMode()
    ? mock.mockGetDashboardStats(userId)
    : supabase.supabaseGetDashboardStats(userId);
}

export async function getAggregateMetrics() {
  return isMockMode()
    ? mock.mockGetAggregateMetrics()
    : supabase.supabaseGetAggregateMetrics();
}

export async function getAllResults(): Promise<ServiceResult<ExperimentResult[]>> {
  return isMockMode() ? mock.mockGetAllResults() : supabase.supabaseGetAllResults();
}
