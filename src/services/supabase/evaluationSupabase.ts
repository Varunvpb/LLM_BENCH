import type {
  ExperimentResult,
  Response,
  ActivityLog,
  LeaderboardEntry,
  DashboardStats,
  ServiceResult,
} from "@/types";
import { createClient } from "@/lib/supabase/client";

export async function supabaseGetResultsByExperiment(
  experimentId: string
): Promise<ServiceResult<ExperimentResult[]>> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("results")
    .select("*, models(name)")
    .eq("experiment_id", experimentId);
  if (error) return { data: null, error: error.message };

  return {
    data: (data ?? []).map((r: Record<string, unknown>) => ({
      id: r.id as string,
      experimentId: r.experiment_id as string,
      modelId: r.model_id as string,
      modelName: (r.models as { name: string })?.name ?? "",
      accuracy: Number(r.accuracy),
      latency: r.latency as number,
      cost: Number(r.cost),
      score: Number(r.score),
      questionsEvaluated: r.questions_evaluated as number,
    })),
    error: null,
  };
}

export async function supabaseGetResponsesByExperiment(
  experimentId: string
): Promise<ServiceResult<Response[]>> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("responses")
    .select("*, models(name)")
    .eq("experiment_id", experimentId);
  if (error) return { data: null, error: error.message };

  return {
    data: (data ?? []).map((r: Record<string, unknown>) => ({
      id: r.id as string,
      experimentId: r.experiment_id as string,
      modelId: r.model_id as string,
      modelName: (r.models as { name: string })?.name ?? "",
      question: r.question as string,
      expectedAnswer: r.expected_answer as string,
      generatedAnswer: r.generated_answer as string,
      score: Number(r.score),
      latency: r.latency as number,
      cost: Number(r.cost),
      inputTokens: r.input_tokens as number | undefined,
      outputTokens: r.output_tokens as number | undefined,
      totalTokens: r.total_tokens as number | undefined,
      provider: r.provider as Response["provider"],
    })),
    error: null,
  };
}

export async function supabaseGetLeaderboard(): Promise<ServiceResult<LeaderboardEntry[]>> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("results")
    .select("*, models(name, provider), experiment_id");
  if (error) return { data: null, error: error.message };

  const modelStats = new Map<string, {
    modelId: string;
    modelName: string;
    provider: string;
    accuracies: number[];
    latencies: number[];
    costs: number[];
    scores: number[];
    experiments: Set<string>;
  }>();

  (data ?? []).forEach((r: Record<string, unknown>) => {
    const modelId = r.model_id as string;
    const models = r.models as { name: string; provider: string };
    const existing = modelStats.get(modelId) ?? {
      modelId,
      modelName: models?.name ?? "",
      provider: models?.provider ?? "OpenAI",
      accuracies: [],
      latencies: [],
      costs: [],
      scores: [],
      experiments: new Set<string>(),
    };
    existing.accuracies.push(Number(r.accuracy));
    existing.latencies.push(r.latency as number);
    existing.costs.push(Number(r.cost));
    existing.scores.push(Number(r.score));
    existing.experiments.add(r.experiment_id as string);
    modelStats.set(modelId, existing);
  });

  const leaderboard: LeaderboardEntry[] = Array.from(modelStats.values())
    .map((s) => ({
      rank: 0,
      modelId: s.modelId,
      modelName: s.modelName,
      provider: s.provider as LeaderboardEntry["provider"],
      accuracy: s.accuracies.reduce((a, b) => a + b, 0) / s.accuracies.length,
      latency: s.latencies.reduce((a, b) => a + b, 0) / s.latencies.length,
      cost: s.costs.reduce((a, b) => a + b, 0) / s.costs.length,
      score: s.scores.reduce((a, b) => a + b, 0) / s.scores.length,
      experimentsCount: s.experiments.size,
    }))
    .sort((a, b) => b.score - a.score)
    .map((entry, i) => ({ ...entry, rank: i + 1 }));

  return { data: leaderboard, error: null };
}

export async function supabaseGetActivityLogs(
  userId: string,
  limit = 10
): Promise<ServiceResult<ActivityLog[]>> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("activity_logs")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) return { data: null, error: error.message };

  return {
    data: (data ?? []).map((a: Record<string, unknown>) => ({
      id: a.id as string,
      userId: a.user_id as string,
      action: a.action as string,
      entityType: a.entity_type as string,
      entityId: a.entity_id as string,
      entityName: a.entity_name as string,
      timestamp: a.created_at as string,
    })),
    error: null,
  };
}

export async function supabaseGetDashboardStats(userId: string): Promise<ServiceResult<DashboardStats>> {
  const supabase = createClient();
  const [expResult, activityResult] = await Promise.all([
    supabase.from("experiments").select("id, status, experiment_models(model_id)").eq("user_id", userId),
    supabase.from("activity_logs").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(5),
  ]);

  const experiments = expResult.data ?? [];
  const completed = experiments.filter((e: { status: string }) => e.status === "Completed");
  const modelIds = new Set<string>();
  experiments.forEach((e: { experiment_models: { model_id: string }[] }) => {
    (e.experiment_models ?? []).forEach((em) => modelIds.add(em.model_id));
  });

  return {
    data: {
      totalExperiments: experiments.length,
      totalEvaluations: completed.length * 10,
      modelsCompared: modelIds.size,
      recentActivity: (activityResult.data ?? []).map((a: Record<string, unknown>) => ({
        id: a.id as string,
        userId: a.user_id as string,
        action: a.action as string,
        entityType: a.entity_type as string,
        entityId: a.entity_id as string,
        entityName: a.entity_name as string,
        timestamp: a.created_at as string,
      })),
    },
    error: null,
  };
}

export async function supabaseGetAggregateMetrics(): Promise<
  ServiceResult<{ accuracy: number; latency: number; cost: number; questionsEvaluated: number }>
> {
  const supabase = createClient();
  const { data, error } = await supabase.from("results").select("*");
  if (error) return { data: null, error: error.message };
  if (!data || data.length === 0) {
    return { data: { accuracy: 0, latency: 0, cost: 0, questionsEvaluated: 0 }, error: null };
  }

  const accuracy = data.reduce((s: number, r: { accuracy: number }) => s + Number(r.accuracy), 0) / data.length;
  const latency = data.reduce((s: number, r: { latency: number }) => s + r.latency, 0) / data.length;
  const cost = data.reduce((s: number, r: { cost: number }) => s + Number(r.cost), 0);
  const questionsEvaluated = data.reduce((s: number, r: { questions_evaluated: number }) => s + r.questions_evaluated, 0);

  return { data: { accuracy, latency, cost, questionsEvaluated }, error: null };
}

export async function supabaseGetAllResults(): Promise<ServiceResult<ExperimentResult[]>> {
  const supabase = createClient();
  const { data, error } = await supabase.from("results").select("*, models(name)");
  if (error) return { data: null, error: error.message };

  return {
    data: (data ?? []).map((r: Record<string, unknown>) => ({
      id: r.id as string,
      experimentId: r.experiment_id as string,
      modelId: r.model_id as string,
      modelName: (r.models as { name: string })?.name ?? "",
      accuracy: Number(r.accuracy),
      latency: r.latency as number,
      cost: Number(r.cost),
      score: Number(r.score),
      questionsEvaluated: r.questions_evaluated as number,
    })),
    error: null,
  };
}
