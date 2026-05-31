import type {
  Dataset,
  DatasetEntry,
  ServiceResult,
} from "@/types";
import { mockDatasets, mockDatasetEntries } from "@/mock/datasets";
import { delay, generateId } from "@/lib/utils";

const datasets = [...mockDatasets];
let entries = [...mockDatasetEntries];

export async function mockGetDatasets(
  userId?: string
): Promise<ServiceResult<Dataset[]>> {
  await delay(500);
  const filtered = userId
    ? datasets.filter((d) => d.userId === userId)
    : datasets;
  return { data: [...filtered], error: null };
}

export async function mockGetAllDatasets(): Promise<ServiceResult<Dataset[]>> {
  await delay(500);
  return { data: [...datasets], error: null };
}

export async function mockGetDatasetById(
  id: string
): Promise<ServiceResult<Dataset>> {
  await delay(300);
  const dataset = datasets.find((d) => d.id === id);
  if (!dataset) return { data: null, error: "Dataset not found" };
  return { data: dataset, error: null };
}

export async function mockGetDatasetEntries(
  datasetId: string
): Promise<ServiceResult<DatasetEntry[]>> {
  await delay(400);
  const filtered = entries.filter((e) => e.datasetId === datasetId);
  return { data: filtered, error: null };
}

export async function mockCreateDataset(
  userId: string,
  data: Omit<Dataset, "id" | "userId" | "createdAt" | "updatedAt" | "entryCount" | "categories">,
  datasetEntries?: Omit<DatasetEntry, "id" | "datasetId">[]
): Promise<ServiceResult<Dataset>> {
  await delay(800);
  const id = generateId();
  const now = new Date().toISOString();
  const newEntries = (datasetEntries ?? []).map((e) => ({
    ...e,
    id: generateId(),
    datasetId: id,
  }));
  entries.push(...newEntries);
  const categories = [...new Set(newEntries.map((e) => e.category))];
  const dataset: Dataset = {
    id,
    userId,
    ...data,
    entryCount: newEntries.length,
    categories,
    createdAt: now,
    updatedAt: now,
  };
  datasets.push(dataset);
  return { data: dataset, error: null };
}

export async function mockUpdateDataset(
  id: string,
  updates: Partial<Pick<Dataset, "name" | "description">>
): Promise<ServiceResult<Dataset>> {
  await delay(600);
  const idx = datasets.findIndex((d) => d.id === id);
  if (idx === -1) return { data: null, error: "Dataset not found" };
  datasets[idx] = {
    ...datasets[idx],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  return { data: datasets[idx], error: null };
}

export async function mockDeleteDataset(
  id: string
): Promise<ServiceResult<boolean>> {
  await delay(500);
  const idx = datasets.findIndex((d) => d.id === id);
  if (idx === -1) return { data: null, error: "Dataset not found" };
  datasets.splice(idx, 1);
  entries = entries.filter((e) => e.datasetId !== id);
  return { data: true, error: null };
}

export async function mockGetDatasetStats(datasetId: string): Promise<
  ServiceResult<{
    totalEntries: number;
    categories: Record<string, number>;
    difficulties: Record<string, number>;
  }>
> {
  await delay(400);
  const datasetEntries = entries.filter((e) => e.datasetId === datasetId);
  const categories: Record<string, number> = {};
  const difficulties: Record<string, number> = {};
  datasetEntries.forEach((e) => {
    categories[e.category] = (categories[e.category] ?? 0) + 1;
    difficulties[e.difficulty] = (difficulties[e.difficulty] ?? 0) + 1;
  });
  return {
    data: {
      totalEntries: datasetEntries.length,
      categories,
      difficulties,
    },
    error: null,
  };
}
