import "server-only";

import type { ModelRecommendation, LeaderboardEntryV2, DashboardRecommendations } from "@/types";
import { formatCurrency } from "@/lib/utils";

interface ModelStats {
  modelName: string;
  provider: "OpenAI" | "Google";
  accuracy: number;
  latency: number;
  cost: number;
  faithfulness: number;
  hallucination: number;
  weightedScore: number;
  ragScore?: number;
}

export function computeWeightedScore(stats: Omit<ModelStats, "weightedScore">): number {
  return (
    stats.accuracy * 0.3 +
    stats.faithfulness * 0.25 +
    (1 - stats.hallucination) * 0.2 +
    Math.max(0, 1 - stats.latency / 5000) * 0.15 +
    Math.max(0, 1 - stats.cost * 10) * 0.1
  );
}

export function generateRecommendations(
  models: ModelStats[],
  datasetType = "general"
): ModelRecommendation[] {
  if (models.length === 0) return [];

  const sorted = [...models].sort((a, b) => b.weightedScore - a.weightedScore);
  const best = sorted[0];
  const mostAccurate = [...models].sort((a, b) => b.accuracy - a.accuracy)[0];
  const fastest = [...models].sort((a, b) => a.latency - b.latency)[0];
  const cheapest = [...models].sort((a, b) => a.cost - b.cost)[0];
  const bestRag = [...models].sort((a, b) => (b.ragScore ?? b.faithfulness) - (a.ragScore ?? a.faithfulness))[0];

  const recs: ModelRecommendation[] = [
    {
      category: "Best Overall",
      modelName: best.modelName,
      provider: best.provider,
      reason: `${best.modelName} delivers the highest weighted score (${(best.weightedScore * 100).toFixed(0)}%) across accuracy, faithfulness, and efficiency.`,
      score: best.weightedScore,
    },
    {
      category: "Most Accurate",
      modelName: mostAccurate.modelName,
      provider: mostAccurate.provider,
      reason: `Use ${mostAccurate.modelName} for accuracy-critical applications (${(mostAccurate.accuracy * 100).toFixed(1)}% accuracy).`,
      score: mostAccurate.accuracy,
    },
    {
      category: "Fastest",
      modelName: fastest.modelName,
      provider: fastest.provider,
      reason: `${fastest.modelName} has the lowest latency at ${Math.round(fastest.latency)}ms average.`,
      score: 1 - fastest.latency / 10000,
    },
    {
      category: "Cheapest",
      modelName: cheapest.modelName,
      provider: cheapest.provider,
      reason: `Use ${cheapest.modelName} for cost-sensitive workloads (${formatCurrency(cheapest.cost)} avg).`,
      score: 1 - cheapest.cost,
    },
    {
      category: "Best for RAG",
      modelName: bestRag.modelName,
      provider: bestRag.provider,
      reason: `${bestRag.modelName} shows strongest faithfulness (${(bestRag.faithfulness * 100).toFixed(0)}%) for retrieval-augmented tasks.`,
      score: bestRag.ragScore ?? bestRag.faithfulness,
    },
  ];

  if (datasetType.includes("education")) {
    recs.push({
      category: "Best for Education",
      modelName: mostAccurate.modelName,
      provider: mostAccurate.provider,
      reason: `${mostAccurate.modelName} recommended for educational benchmarks requiring high correctness.`,
      score: mostAccurate.accuracy,
    });
  }

  return recs;
}

export function buildDashboardRecommendations(
  models: ModelStats[]
): DashboardRecommendations {
  const recs = generateRecommendations(models);
  const find = (cat: string) => recs.find((r) => r.category === cat) ?? null;

  return {
    recommendedModel: find("Best Overall"),
    mostCostEfficient: find("Cheapest"),
    highestAccuracy: find("Most Accurate"),
    bestRagPerformer: find("Best for RAG"),
  };
}

export function rankLeaderboardV2(
  entries: LeaderboardEntryV2[],
  filters?: { provider?: string; modelId?: string }
): LeaderboardEntryV2[] {
  let filtered = [...entries];
  if (filters?.provider) filtered = filtered.filter((e) => e.provider === filters.provider);
  if (filters?.modelId) filtered = filtered.filter((e) => e.modelId === filters.modelId);

  return filtered
    .sort((a, b) => b.weightedScore - a.weightedScore)
    .map((e, i) => ({ ...e, rank: i + 1 }));
}

export function statsFromResults(
  results: {
    modelName: string;
    provider: string;
    accuracy: number;
    latency: number;
    cost: number;
    faithfulnessScore?: number;
    hallucinationScore?: number;
    overallDeepevalScore?: number;
  }[]
): ModelStats[] {
  const map = new Map<string, ModelStats & { count: number }>();

  for (const r of results) {
    const key = r.modelName;
    const existing = map.get(key) ?? {
      modelName: r.modelName,
      provider: r.provider as "OpenAI" | "Google",
      accuracy: 0, latency: 0, cost: 0, faithfulness: 0, hallucination: 0,
      weightedScore: 0, count: 0,
    };
    existing.accuracy += r.accuracy;
    existing.latency += r.latency;
    existing.cost += r.cost;
    existing.faithfulness += r.faithfulnessScore ?? r.overallDeepevalScore ?? r.accuracy;
    existing.hallucination += r.hallucinationScore ?? 0;
    existing.count++;
    map.set(key, existing);
  }

  return Array.from(map.values()).map((m) => {
    const stats = {
      modelName: m.modelName,
      provider: m.provider,
      accuracy: m.accuracy / m.count,
      latency: m.latency / m.count,
      cost: m.cost / m.count,
      faithfulness: m.faithfulness / m.count,
      hallucination: m.hallucination / m.count,
      weightedScore: 0,
    };
    return { ...stats, weightedScore: computeWeightedScore(stats) };
  });
}
