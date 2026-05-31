import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { statsFromResults, buildDashboardRecommendations } from "@/services/recommendations/recommendationEngine";

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data: results } = await supabase
      .from("results")
      .select("*, models(name, provider)");

    const mapped = (results ?? []).map((r: Record<string, unknown>) => ({
      modelName: (r.models as { name: string })?.name ?? "",
      provider: (r.models as { provider: string })?.provider ?? "OpenAI",
      accuracy: Number(r.accuracy),
      latency: r.latency as number,
      cost: Number(r.cost),
      faithfulnessScore: Number(r.faithfulness_score ?? 0),
      hallucinationScore: Number(r.hallucination_score ?? 0),
      overallDeepevalScore: Number(r.overall_deepeval_score ?? 0),
    }));

    const stats = statsFromResults(mapped);
    const recommendations = buildDashboardRecommendations(stats);

    return NextResponse.json({ recommendations, models: stats });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed" },
      { status: 500 }
    );
  }
}
