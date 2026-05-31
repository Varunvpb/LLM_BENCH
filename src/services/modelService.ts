import { isMockMode } from "@/lib/config";
import type { LLMModel, ServiceResult } from "@/types";
import * as mock from "./mock/modelMock";
import * as supabase from "./supabase/modelSupabase";

export async function getModels(): Promise<ServiceResult<LLMModel[]>> {
  return isMockMode() ? mock.mockGetModels() : supabase.supabaseGetModels();
}

export async function getModelById(id: string): Promise<ServiceResult<LLMModel>> {
  return isMockMode() ? mock.mockGetModelById(id) : supabase.supabaseGetModelById(id);
}

export async function toggleModel(id: string, enabled: boolean): Promise<ServiceResult<LLMModel>> {
  return isMockMode() ? mock.mockToggleModel(id, enabled) : supabase.supabaseToggleModel(id, enabled);
}

export async function getEnabledModels(): Promise<ServiceResult<LLMModel[]>> {
  return isMockMode() ? mock.mockGetEnabledModels() : supabase.supabaseGetEnabledModels();
}
