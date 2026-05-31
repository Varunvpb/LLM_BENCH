import "server-only";

import { runEvaluationPipeline, runBatchEvaluationPipeline } from "./evaluationPipeline";
import type { DeepEvalInput, DeepEvalScores } from "./types";

export type { DeepEvalInput, DeepEvalScores };

export async function evaluateResponse(input: DeepEvalInput) {
  return runEvaluationPipeline(input);
}

export async function evaluateBatch(inputs: DeepEvalInput[]) {
  return runBatchEvaluationPipeline(inputs);
}

export {
  calculateAllMetrics,
  aggregateMetrics,
  calculateHeuristicMetrics,
} from "./metricCalculator";

export { runEvaluationPipeline, runBatchEvaluationPipeline } from "./evaluationPipeline";

/** Supported DeepEval-style metrics */
export const SUPPORTED_METRICS = [
  "Accuracy",
  "Answer Relevance",
  "Faithfulness",
  "Hallucination",
  "Context Precision",
  "Context Recall",
  "Correctness",
  "Semantic Similarity",
] as const;
