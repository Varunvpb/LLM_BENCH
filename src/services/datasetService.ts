import { isMockMode } from "@/lib/config";
import type { Dataset, DatasetEntry, ServiceResult } from "@/types";
import * as mock from "./mock/datasetMock";
import * as supabase from "./supabase/datasetSupabase";

export async function getDatasets(userId: string): Promise<ServiceResult<Dataset[]>> {
  return isMockMode() ? mock.mockGetDatasets(userId) : supabase.supabaseGetDatasets(userId);
}

export async function getAllDatasets(): Promise<ServiceResult<Dataset[]>> {
  return isMockMode() ? mock.mockGetAllDatasets() : supabase.supabaseGetAllDatasets();
}

export async function getDatasetById(id: string): Promise<ServiceResult<Dataset>> {
  return isMockMode() ? mock.mockGetDatasetById(id) : supabase.supabaseGetDatasetById(id);
}

export async function getDatasetEntries(datasetId: string): Promise<ServiceResult<DatasetEntry[]>> {
  return isMockMode()
    ? mock.mockGetDatasetEntries(datasetId)
    : supabase.supabaseGetDatasetEntries(datasetId);
}

export async function createDataset(
  userId: string,
  data: Omit<Dataset, "id" | "userId" | "createdAt" | "updatedAt" | "entryCount" | "categories">,
  entries?: Omit<DatasetEntry, "id" | "datasetId">[]
): Promise<ServiceResult<Dataset>> {
  return isMockMode()
    ? mock.mockCreateDataset(userId, data, entries)
    : supabase.supabaseCreateDataset(userId, data, entries);
}

export async function updateDataset(
  id: string,
  updates: Partial<Pick<Dataset, "name" | "description">>
): Promise<ServiceResult<Dataset>> {
  return isMockMode()
    ? mock.mockUpdateDataset(id, updates)
    : supabase.supabaseUpdateDataset(id, updates);
}

export async function deleteDataset(id: string): Promise<ServiceResult<boolean>> {
  return isMockMode() ? mock.mockDeleteDataset(id) : supabase.supabaseDeleteDataset(id);
}

export async function getDatasetStats(datasetId: string) {
  return isMockMode()
    ? mock.mockGetDatasetStats(datasetId)
    : supabase.supabaseGetDatasetStats(datasetId);
}
