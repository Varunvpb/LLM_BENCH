import "server-only";

import { createClient } from "@/lib/supabase/server";
import { generateModelResponse } from "./llmProvider";
import { scoreResponse, computeAggregateScore } from "./scoring";
import { runEvaluationPipeline } from "@/services/deepeval/evaluationPipeline";
import type { DeepEvalScores } from "@/services/deepeval/types";
import type { ModelProvider } from "@/types";

export interface ExperimentLogEntry {
  timestamp: string;
  level: "INFO" | "ERROR" | "WARN";
  message: string;
}

export interface RunExperimentResult {
  success: boolean;
  experimentId: string;
  logs: ExperimentLogEntry[];
  error?: string;
}

interface ModelRow {
  id: string;
  name: string;
  provider: string;
  enabled?: boolean;
}

interface DatasetEntryRow {
  id: string;
  question: string;
  expected_answer: string;
}

function log(
  logs: ExperimentLogEntry[],
  level: ExperimentLogEntry["level"],
  message: string
): void {
  logs.push({ timestamp: new Date().toISOString(), level, message });
}

export async function runExperiment(experimentId: string): Promise<RunExperimentResult> {
  const logs: ExperimentLogEntry[] = [];
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { success: false, experimentId, logs, error: "Unauthorized" };
  }

  const { data: experiment, error: expError } = await supabase
    .from("experiments")
    .select("*")
    .eq("id", experimentId)
    .eq("user_id", user.id)
    .single();

  if (expError || !experiment) {
    return { success: false, experimentId, logs, error: "Experiment not found" };
  }

  if (experiment.status === "Running") {
    return { success: false, experimentId, logs, error: "Experiment is already running" };
  }

  const { data: expModels } = await supabase
    .from("experiment_models")
    .select("model_id, models(id, name, provider, enabled)")
    .eq("experiment_id", experimentId);

  const models: ModelRow[] = (expModels ?? [])
    .map((em: { model_id: string; models: ModelRow | ModelRow[] | null }) => {
      const m = em.models;
      if (Array.isArray(m)) return m[0];
      return m;
    })
    .filter((m): m is ModelRow => !!m && m.enabled !== false);

  if (models.length === 0) {
    return { success: false, experimentId, logs, error: "No enabled models selected" };
  }

  const { data: entries, error: entriesError } = await supabase
    .from("dataset_entries")
    .select("id, question, expected_answer")
    .eq("dataset_id", experiment.dataset_id);

  if (entriesError || !entries?.length) {
    return { success: false, experimentId, logs, error: "Dataset has no entries" };
  }

  const datasetEntries = entries as DatasetEntryRow[];
  const totalSteps = datasetEntries.length * models.length;
  let completedSteps = 0;

  await supabase
    .from("experiments")
    .update({ status: "Running", progress: 0 })
    .eq("id", experimentId);

  await supabase.from("responses").delete().eq("experiment_id", experimentId);
  await supabase.from("results").delete().eq("experiment_id", experimentId);
  await supabase.from("evaluation_metrics").delete().eq("experiment_id", experimentId);

  log(logs, "INFO", `Starting evaluation: ${datasetEntries.length} questions × ${models.length} models`);

  const modelAggregates = new Map<
    string,
    {
      modelId: string;
      modelName: string;
      provider: ModelProvider;
      scores: number[];
      latencies: number[];
      costs: number[];
      inputTokens: number;
      outputTokens: number;
      totalTokens: number;
      deepevalScores: DeepEvalScores[];
    }
  >();

  try {
    for (const entry of datasetEntries) {
      for (const model of models) {
        const provider = model.provider as ModelProvider;
        log(logs, "INFO", `Evaluating "${entry.question.slice(0, 50)}..." with ${model.name}`);

        try {
          const result = await generateModelResponse(model.name, provider, entry.question);
          const score = scoreResponse(entry.expected_answer, result.text);

          const { scores: deepevalScores } = await runEvaluationPipeline({
            question: entry.question,
            expectedAnswer: entry.expected_answer,
            generatedAnswer: result.text,
          });

          const { data: insertedResponse } = await supabase.from("responses").insert({
            experiment_id: experimentId,
            model_id: model.id,
            question: entry.question,
            expected_answer: entry.expected_answer,
            generated_answer: result.text,
            score,
            latency: result.latencyMs,
            cost: result.cost,
            input_tokens: result.inputTokens,
            output_tokens: result.outputTokens,
            total_tokens: result.totalTokens,
            provider: result.provider,
          }).select("id").single();

          if (insertedResponse?.id) {
            await supabase.from("evaluation_metrics").insert({
              response_id: insertedResponse.id,
              experiment_id: experimentId,
              model_id: model.id,
              accuracy_score: deepevalScores.accuracyScore,
              relevance_score: deepevalScores.relevanceScore,
              faithfulness_score: deepevalScores.faithfulnessScore,
              hallucination_score: deepevalScores.hallucinationScore,
              context_precision: deepevalScores.contextPrecision,
              context_recall: deepevalScores.contextRecall,
              correctness_score: deepevalScores.correctnessScore,
              semantic_similarity: deepevalScores.semanticSimilarity,
              overall_score: deepevalScores.overallScore,
            });
          }

          const agg = modelAggregates.get(model.id) ?? {
            modelId: model.id,
            modelName: model.name,
            provider,
            scores: [],
            latencies: [],
            costs: [],
            inputTokens: 0,
            outputTokens: 0,
            totalTokens: 0,
            deepevalScores: [],
          };
          agg.scores.push(score);
          agg.latencies.push(result.latencyMs);
          agg.costs.push(result.cost);
          agg.inputTokens += result.inputTokens;
          agg.outputTokens += result.outputTokens;
          agg.totalTokens += result.totalTokens;
          agg.deepevalScores.push(deepevalScores);
          modelAggregates.set(model.id, agg);

          log(
            logs,
            "INFO",
            `${model.name}: score=${(score * 100).toFixed(0)}%, DeepEval=${(deepevalScores.overallScore * 100).toFixed(0)}%, ${result.latencyMs}ms`
          );
        } catch (modelErr) {
          const msg = modelErr instanceof Error ? modelErr.message : "Model call failed";
          log(logs, "ERROR", `${model.name} failed: ${msg}`);
          throw modelErr;
        }

        completedSteps++;
        const progress = Math.round((completedSteps / totalSteps) * 100);
        await supabase.from("experiments").update({ progress }).eq("id", experimentId);
      }
    }

    for (const [, agg] of modelAggregates) {
      const accuracy = agg.scores.reduce((a, b) => a + b, 0) / agg.scores.length;
      const latency = agg.latencies.reduce((a, b) => a + b, 0) / agg.latencies.length;
      const cost = agg.costs.reduce((a, b) => a + b, 0);
      const score = computeAggregateScore(accuracy, latency, cost);

      const avgDeepEval = (key: keyof DeepEvalScores) =>
        agg.deepevalScores.reduce((s, m) => s + m[key], 0) / agg.deepevalScores.length;

      await supabase.from("results").insert({
        experiment_id: experimentId,
        model_id: agg.modelId,
        accuracy,
        latency: Math.round(latency),
        cost,
        score,
        questions_evaluated: agg.scores.length,
        faithfulness_score: avgDeepEval("faithfulnessScore"),
        hallucination_score: avgDeepEval("hallucinationScore"),
        relevance_score: avgDeepEval("relevanceScore"),
        overall_deepeval_score: avgDeepEval("overallScore"),
      });
    }

    await supabase
      .from("experiments")
      .update({
        status: "Completed",
        progress: 100,
        completed_at: new Date().toISOString(),
      })
      .eq("id", experimentId);

    await supabase.from("activity_logs").insert({
      user_id: user.id,
      action: "completed",
      entity_type: "experiment",
      entity_id: experimentId,
      entity_name: experiment.name,
    });

    log(logs, "INFO", "Evaluation completed successfully");

    return { success: true, experimentId, logs };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Evaluation failed";
    log(logs, "ERROR", errorMsg);

    await supabase
      .from("experiments")
      .update({ status: "Failed", progress: Math.round((completedSteps / totalSteps) * 100) })
      .eq("id", experimentId);

    await supabase.from("activity_logs").insert({
      user_id: user.id,
      action: "failed",
      entity_type: "experiment",
      entity_id: experimentId,
      entity_name: experiment.name,
    });

    return { success: false, experimentId, logs, error: errorMsg };
  }
}
