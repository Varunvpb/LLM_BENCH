import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { statsFromResults, generateRecommendations } from "@/services/recommendations/recommendationEngine";

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const provider = searchParams.get("provider") ?? undefined;
    const v2 = searchParams.get("v2") === "true";

    const { data: results } = await supabase
      .from("results")
      .select("*, models(name, provider), experiments(created_at, dataset_id)")
      .order("created_at", { ascending: false });

    if (!results?.length) {
      return NextResponse.json({ leaderboard: [], recommendations: [] });
    }

    const mapped = results.map((r: Record<string, unknown>) => ({
      modelId: r.model_id as string,
      modelName: (r.models as { name: string })?.name ?? "",
      provider: (r.models as { provider: string })?.provider ?? "OpenAI",
      accuracy: Number(r.accuracy),
      latency: r.latency as number,
      cost: Number(r.cost),
      score: Number(r.score),
      faithfulnessScore: Number(r.faithfulness_score ?? 0),
      hallucinationScore: Number(r.hallucination_score ?? 0),
      overallDeepevalScore: Number(r.overall_deepeval_score ?? 0),
      experimentsCount: 1,
    }));

    let filtered = mapped;
    if (provider) filtered = filtered.filter((e) => e.provider === provider);

    const modelStats = statsFromResults(mapped);
    const recommendations = generateRecommendations(modelStats);

    if (v2) {
      const weighted = modelStats.map((s, i) => ({
        rank: i + 1,
        modelId: filtered.find((f) => f.modelName === s.modelName)?.modelId ?? "",
        modelName: s.modelName,
        provider: s.provider,
        accuracy: s.accuracy,
        latency: s.latency,
        cost: s.cost,
        score: s.weightedScore * 100,
        faithfulness: s.faithfulness,
        hallucination: s.hallucination,
        weightedScore: s.weightedScore,
        experimentsCount: filtered.filter((f) => f.modelName === s.modelName).length,
      })).sort((a, b) => b.weightedScore - a.weightedScore)
        .map((e, i) => ({ ...e, rank: i + 1 }));

      return NextResponse.json({ leaderboard: weighted, recommendations });
    }

    const leaderboard = filtered
      .sort((a, b) => b.score - a.score)
      .map((e, i) => ({ ...e, rank: i + 1 }));

    return NextResponse.json({ leaderboard, recommendations });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed" },
      { status: 500 }
    );
  }
}
