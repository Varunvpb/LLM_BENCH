import type { LLMModel, ServiceResult } from "@/types";
import { mockModels } from "@/mock/models";
import { delay } from "@/lib/utils";

const models = [...mockModels];

export async function mockGetModels(): Promise<ServiceResult<LLMModel[]>> {
  await delay(500);
  return { data: [...models], error: null };
}

export async function mockGetModelById(
  id: string
): Promise<ServiceResult<LLMModel>> {
  await delay(300);
  const model = models.find((m) => m.id === id);
  if (!model) return { data: null, error: "Model not found" };
  return { data: model, error: null };
}

export async function mockToggleModel(
  id: string,
  enabled: boolean
): Promise<ServiceResult<LLMModel>> {
  await delay(400);
  const idx = models.findIndex((m) => m.id === id);
  if (idx === -1) return { data: null, error: "Model not found" };
  models[idx] = { ...models[idx], enabled };
  return { data: models[idx], error: null };
}

export async function mockGetEnabledModels(): Promise<ServiceResult<LLMModel[]>> {
  await delay(400);
  return { data: models.filter((m) => m.enabled), error: null };
}
