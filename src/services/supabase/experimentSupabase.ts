import type { Experiment, ServiceResult, EvaluationType } from "@/types";
import { createClient } from "@/lib/supabase/client";

async function enrichExperiment(
  row: {
    id: string;
    user_id: string;
    name: string;
    description: string | null;
    dataset_id: string;
    evaluation_type: string;
    status: string;
    progress: number;
    created_at: string;
    completed_at: string | null;
  },
  supabase: ReturnType<typeof createClient>
): Promise<Experiment> {
  const [{ data: dataset }, { data: expModels }] = await Promise.all([
    supabase.from("datasets").select("name").eq("id", row.dataset_id).single(),
    supabase.from("experiment_models").select("model_id, models(name)").eq("experiment_id", row.id),
  ]);

  const modelNames = (expModels ?? []).map(
    (em: { model_id: string; models: { name: string } | { name: string }[] | null }) => {
      const models = em.models;
      if (Array.isArray(models)) return models[0]?.name ?? em.model_id;
      return models?.name ?? em.model_id;
    }
  );
  const modelIds = (expModels ?? []).map((em: { model_id: string }) => em.model_id);

  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    description: row.description ?? "",
    datasetId: row.dataset_id,
    datasetName: dataset?.name ?? "Unknown",
    modelIds,
    modelNames,
    evaluationType: row.evaluation_type as EvaluationType,
    status: row.status as Experiment["status"],
    progress: row.progress,
    createdAt: row.created_at,
    completedAt: row.completed_at ?? undefined,
  };
}

export async function supabaseGetExperiments(userId: string): Promise<ServiceResult<Experiment[]>> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("experiments")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) return { data: null, error: error.message };

  const experiments = await Promise.all((data ?? []).map((row) => enrichExperiment(row, supabase)));
  return { data: experiments, error: null };
}

export async function supabaseGetAllExperiments(): Promise<ServiceResult<Experiment[]>> {
  const supabase = createClient();
  const { data, error } = await supabase.from("experiments").select("*").order("created_at", { ascending: false });
  if (error) return { data: null, error: error.message };
  const experiments = await Promise.all((data ?? []).map((row) => enrichExperiment(row, supabase)));
  return { data: experiments, error: null };
}

export async function supabaseGetExperimentById(id: string): Promise<ServiceResult<Experiment>> {
  const supabase = createClient();
  const { data, error } = await supabase.from("experiments").select("*").eq("id", id).single();
  if (error || !data) return { data: null, error: error?.message ?? "Experiment not found" };
  return { data: await enrichExperiment(data, supabase), error: null };
}

export async function supabaseCreateExperiment(
  userId: string,
  data: {
    name: string;
    description: string;
    datasetId: string;
    modelIds: string[];
    evaluationType: EvaluationType;
  }
): Promise<ServiceResult<Experiment>> {
  const supabase = createClient();
  const { data: experiment, error } = await supabase
    .from("experiments")
    .insert({
      user_id: userId,
      name: data.name,
      description: data.description,
      dataset_id: data.datasetId,
      evaluation_type: data.evaluationType,
      status: "Pending",
      progress: 0,
    })
    .select()
    .single();

  if (error || !experiment) return { data: null, error: error?.message ?? "Create failed" };

  if (data.modelIds.length > 0) {
    await supabase.from("experiment_models").insert(
      data.modelIds.map((modelId) => ({
        experiment_id: experiment.id,
        model_id: modelId,
      }))
    );
  }

  return { data: await enrichExperiment(experiment, supabase), error: null };
}

export async function supabaseDeleteExperiment(id: string): Promise<ServiceResult<boolean>> {
  const supabase = createClient();
  const { error } = await supabase.from("experiments").delete().eq("id", id);
  if (error) return { data: null, error: error.message };
  return { data: true, error: null };
}

export async function supabaseGetRecentExperiments(limit = 5): Promise<ServiceResult<Experiment[]>> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("experiments")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) return { data: null, error: error.message };
  const experiments = await Promise.all((data ?? []).map((row) => enrichExperiment(row, supabase)));
  return { data: experiments, error: null };
}
