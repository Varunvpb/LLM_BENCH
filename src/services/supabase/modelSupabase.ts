import type { LLMModel, ServiceResult } from "@/types";
import { createClient } from "@/lib/supabase/client";

function mapModel(row: {
  id: string;
  name: string;
  provider: string;
  description: string | null;
  context_window: number;
  cost_per_1k_tokens: number;
  enabled: boolean;
  created_at: string;
}): LLMModel {
  return {
    id: row.id,
    name: row.name,
    provider: row.provider as LLMModel["provider"],
    description: row.description ?? "",
    contextWindow: row.context_window,
    costPer1kTokens: Number(row.cost_per_1k_tokens),
    enabled: row.enabled,
    createdAt: row.created_at,
  };
}

export async function supabaseGetModels(): Promise<ServiceResult<LLMModel[]>> {
  const supabase = createClient();
  const { data, error } = await supabase.from("models").select("*").order("name");
  if (error) return { data: null, error: error.message };
  return { data: (data ?? []).map(mapModel), error: null };
}

export async function supabaseGetModelById(id: string): Promise<ServiceResult<LLMModel>> {
  const supabase = createClient();
  const { data, error } = await supabase.from("models").select("*").eq("id", id).single();
  if (error || !data) return { data: null, error: error?.message ?? "Model not found" };
  return { data: mapModel(data), error: null };
}

export async function supabaseToggleModel(
  id: string,
  enabled: boolean
): Promise<ServiceResult<LLMModel>> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("models")
    .update({ enabled })
    .eq("id", id)
    .select()
    .single();
  if (error || !data) return { data: null, error: error?.message ?? "Update failed" };
  return { data: mapModel(data), error: null };
}

export async function supabaseGetEnabledModels(): Promise<ServiceResult<LLMModel[]>> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("models")
    .select("*")
    .eq("enabled", true)
    .order("name");
  if (error) return { data: null, error: error.message };
  return { data: (data ?? []).map(mapModel), error: null };
}
