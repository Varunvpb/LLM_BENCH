import "server-only";

import { calculateAllMetrics, aggregateMetrics } from "./metricCalculator";
import type { DeepEvalInput, DeepEvalScores } from "./types";

export type { DeepEvalInput, DeepEvalScores };

export interface PipelineResult {
  scores: DeepEvalScores;
  evaluatedAt: string;
}

export async function runEvaluationPipeline(input: DeepEvalInput): Promise<PipelineResult> {
  const scores = await calculateAllMetrics(input);
  return { scores, evaluatedAt: new Date().toISOString() };
}

export async function runBatchEvaluationPipeline(
  inputs: DeepEvalInput[]
): Promise<{ results: PipelineResult[]; aggregate: DeepEvalScores }> {
  const results: PipelineResult[] = [];
  for (const input of inputs) {
    results.push(await runEvaluationPipeline(input));
  }
  return {
    results,
    aggregate: aggregateMetrics(results.map((r) => r.scores)),
  };
}

export { calculateAllMetrics, aggregateMetrics, calculateHeuristicMetrics } from "./metricCalculator";
