import type {
  Experiment,
  ServiceResult,
  EvaluationType,
} from "@/types";
import { mockExperiments } from "@/mock/experiments";
import { mockModels } from "@/mock/models";
import { mockDatasets } from "@/mock/datasets";
import { delay, generateId } from "@/lib/utils";

const experiments = [...mockExperiments];

export async function mockGetExperiments(
  userId?: string
): Promise<ServiceResult<Experiment[]>> {
  await delay(500);
  const filtered = userId
    ? experiments.filter((e) => e.userId === userId)
    : experiments;
  return { data: [...filtered].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  ), error: null };
}

export async function mockGetAllExperiments(): Promise<ServiceResult<Experiment[]>> {
  await delay(500);
  return { data: [...experiments], error: null };
}

export async function mockGetExperimentById(
  id: string
): Promise<ServiceResult<Experiment>> {
  await delay(300);
  const exp = experiments.find((e) => e.id === id);
  if (!exp) return { data: null, error: "Experiment not found" };
  return { data: exp, error: null };
}

export async function mockCreateExperiment(
  userId: string,
  data: {
    name: string;
    description: string;
    datasetId: string;
    modelIds: string[];
    evaluationType: EvaluationType;
  }
): Promise<ServiceResult<Experiment>> {
  await delay(800);
  const dataset = mockDatasets.find((d) => d.id === data.datasetId);
  const modelNames = data.modelIds.map(
    (id) => mockModels.find((m) => m.id === id)?.name ?? id
  );
  const experiment: Experiment = {
    id: generateId(),
    userId,
    name: data.name,
    description: data.description,
    datasetId: data.datasetId,
    datasetName: dataset?.name ?? "Unknown Dataset",
    modelIds: data.modelIds,
    modelNames,
    evaluationType: data.evaluationType,
    status: "Pending",
    progress: 0,
    createdAt: new Date().toISOString(),
  };
  experiments.unshift(experiment);
  return { data: experiment, error: null };
}

export async function mockDeleteExperiment(
  id: string
): Promise<ServiceResult<boolean>> {
  await delay(500);
  const idx = experiments.findIndex((e) => e.id === id);
  if (idx === -1) return { data: null, error: "Experiment not found" };
  experiments.splice(idx, 1);
  return { data: true, error: null };
}

export async function mockGetRecentExperiments(
  limit = 5
): Promise<ServiceResult<Experiment[]>> {
  await delay(400);
  const sorted = [...experiments].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return { data: sorted.slice(0, limit), error: null };
}
