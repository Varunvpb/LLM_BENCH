import "server-only";

import { mockExperiments } from "@/mock/experiments";
import { mockModels } from "@/mock/models";
import { mockDatasetEntries } from "@/mock/datasets";
import { mockResults, mockResponses } from "@/mock/results";
import { scoreResponse, computeAggregateScore } from "./scoring";
import type { ExperimentLogEntry, RunExperimentResult } from "./evaluationEngine";
import { generateId } from "@/lib/utils";

function log(
  logs: ExperimentLogEntry[],
  level: ExperimentLogEntry["level"],
  message: string
): void {
  logs.push({ timestamp: new Date().toISOString(), level, message });
}

/** Simulated evaluation for mock mode — no API keys required */
export async function runMockExperiment(experimentId: string): Promise<RunExperimentResult> {
  const logs: ExperimentLogEntry[] = [];
  const expIdx = mockExperiments.findIndex((e) => e.id === experimentId);

  if (expIdx === -1) {
    return { success: false, experimentId, logs, error: "Experiment not found" };
  }

  const experiment = mockExperiments[expIdx];
  if (experiment.status === "Running") {
    return { success: false, experimentId, logs, error: "Experiment is already running" };
  }

  const models = experiment.modelIds
    .map((id) => mockModels.find((m) => m.id === id))
    .filter((m) => m && m.enabled);

  const entries = mockDatasetEntries.filter((e) => e.datasetId === experiment.datasetId);

  if (models.length === 0) {
    return { success: false, experimentId, logs, error: "No enabled models selected" };
  }
  if (entries.length === 0) {
    return { success: false, experimentId, logs, error: "Dataset has no entries" };
  }

  mockExperiments[expIdx] = { ...experiment, status: "Running", progress: 0 };
  log(logs, "INFO", `Starting mock evaluation: ${entries.length} questions × ${models.length} models`);

  mockResults.splice(
    0,
    mockResults.length,
    ...mockResults.filter((r) => r.experimentId !== experimentId)
  );
  mockResponses.splice(
    0,
    mockResponses.length,
    ...mockResponses.filter((r) => r.experimentId !== experimentId)
  );

  const totalSteps = entries.length * models.length;
  let completedSteps = 0;

  const modelAggregates = new Map<
    string,
    { scores: number[]; latencies: number[]; costs: number[]; inputTokens: number; outputTokens: number }
  >();

  try {
    for (const entry of entries) {
      for (const model of models) {
        if (!model) continue;

        await new Promise((r) => setTimeout(r, 200));

        const generatedAnswer = `[Mock] ${entry.expectedAnswer}`;
        const score = scoreResponse(entry.expectedAnswer, generatedAnswer);
        const latencyMs = 300 + Math.floor(Math.random() * 700);
        const inputTokens = Math.ceil(entry.question.length / 4);
        const outputTokens = Math.ceil(generatedAnswer.length / 4);
        const cost = (inputTokens + outputTokens) * (model.costPer1kTokens / 1000);

        mockResponses.push({
          id: generateId(),
          experimentId,
          modelId: model.id,
          modelName: model.name,
          question: entry.question,
          expectedAnswer: entry.expectedAnswer,
          generatedAnswer,
          score,
          latency: latencyMs,
          cost,
          inputTokens,
          outputTokens,
          totalTokens: inputTokens + outputTokens,
          provider: model.provider,
        });

        const agg = modelAggregates.get(model.id) ?? {
          scores: [],
          latencies: [],
          costs: [],
          inputTokens: 0,
          outputTokens: 0,
        };
        agg.scores.push(score);
        agg.latencies.push(latencyMs);
        agg.costs.push(cost);
        agg.inputTokens += inputTokens;
        agg.outputTokens += outputTokens;
        modelAggregates.set(model.id, agg);

        completedSteps++;
        mockExperiments[expIdx].progress = Math.round((completedSteps / totalSteps) * 100);

        log(
          logs,
          "INFO",
          `${model.name}: score=${(score * 100).toFixed(0)}%, ${latencyMs}ms (mock)`
        );
      }
    }

    for (const model of models) {
      if (!model) continue;
      const agg = modelAggregates.get(model.id);
      if (!agg) continue;

      const accuracy = agg.scores.reduce((a, b) => a + b, 0) / agg.scores.length;
      const latency = agg.latencies.reduce((a, b) => a + b, 0) / agg.latencies.length;
      const cost = agg.costs.reduce((a, b) => a + b, 0);

      mockResults.push({
        id: generateId(),
        experimentId,
        modelId: model.id,
        modelName: model.name,
        accuracy,
        latency: Math.round(latency),
        cost,
        score: computeAggregateScore(accuracy, latency, cost),
        questionsEvaluated: agg.scores.length,
      });
    }

    mockExperiments[expIdx] = {
      ...mockExperiments[expIdx],
      status: "Completed",
      progress: 100,
      completedAt: new Date().toISOString(),
    };

    log(logs, "INFO", "Mock evaluation completed successfully");
    return { success: true, experimentId, logs };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Mock evaluation failed";
    log(logs, "ERROR", errorMsg);
    mockExperiments[expIdx] = {
      ...mockExperiments[expIdx],
      status: "Failed",
      progress: Math.round((completedSteps / totalSteps) * 100),
    };
    return { success: false, experimentId, logs, error: errorMsg };
  }
}
