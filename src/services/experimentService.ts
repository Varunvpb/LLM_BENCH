import { isMockMode } from "@/lib/config";
import type { Experiment, ServiceResult, EvaluationType } from "@/types";
import * as mock from "./mock/experimentMock";
import * as supabase from "./supabase/experimentSupabase";

export async function getExperiments(userId: string): Promise<ServiceResult<Experiment[]>> {
  return isMockMode() ? mock.mockGetExperiments(userId) : supabase.supabaseGetExperiments(userId);
}

export async function getAllExperiments(): Promise<ServiceResult<Experiment[]>> {
  return isMockMode() ? mock.mockGetAllExperiments() : supabase.supabaseGetAllExperiments();
}

export async function getExperimentById(id: string): Promise<ServiceResult<Experiment>> {
  return isMockMode() ? mock.mockGetExperimentById(id) : supabase.supabaseGetExperimentById(id);
}

export async function createExperiment(
  userId: string,
  data: {
    name: string;
    description: string;
    datasetId: string;
    modelIds: string[];
    evaluationType: EvaluationType;
  }
): Promise<ServiceResult<Experiment>> {
  return isMockMode()
    ? mock.mockCreateExperiment(userId, data)
    : supabase.supabaseCreateExperiment(userId, data);
}

export async function deleteExperiment(id: string): Promise<ServiceResult<boolean>> {
  return isMockMode() ? mock.mockDeleteExperiment(id) : supabase.supabaseDeleteExperiment(id);
}

export async function getRecentExperiments(limit = 5): Promise<ServiceResult<Experiment[]>> {
  return isMockMode()
    ? mock.mockGetRecentExperiments(limit)
    : supabase.supabaseGetRecentExperiments(limit);
}

export async function runExperiment(
  experimentId: string
): Promise<ServiceResult<import("@/types").RunExperimentResponse>> {
  try {
    const res = await fetch(`/api/experiments/${experimentId}/run`, { method: "POST" });
    const data = await res.json();
    if (!res.ok) {
      return { data: null, error: data.error ?? "Failed to run experiment" };
    }
    return { data, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : "Failed to run experiment",
    };
  }
}
