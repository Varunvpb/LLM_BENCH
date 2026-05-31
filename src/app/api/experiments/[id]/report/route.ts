import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateRecommendations, statsFromResults } from "@/services/recommendations/recommendationEngine";
import { convertUsdToInr, formatCurrency } from "@/lib/utils";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data: experiment } = await supabase
      .from("experiments")
      .select("*, datasets(name)")
      .eq("id", id)
      .eq("user_id", user.id)
      .single();

    if (!experiment) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const [{ data: results }, { data: metrics }] = await Promise.all([
      supabase.from("results").select("*, models(name, provider)").eq("experiment_id", id),
      supabase.from("evaluation_metrics").select("*").eq("experiment_id", id),
    ]);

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

    const recommendations = generateRecommendations(statsFromResults(mapped));

    const report = {
      experimentId: id,
      experimentName: experiment.name,
      datasetName: (experiment.datasets as { name: string })?.name ?? "",
      status: experiment.status,
      modelsTested: mapped.map((m) => m.modelName),
      results: results ?? [],
      metrics: metrics ?? [],
      recommendations,
      generatedAt: new Date().toISOString(),
    };

    return NextResponse.json(report);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") ?? "csv";

  const reportRes = await GET(request, { params: Promise.resolve({ id }) });
  const report = await reportRes.json();

  if (report.error) return NextResponse.json(report, { status: 404 });

  if (format === "csv") {
    const rows = [
      ["Model", "Accuracy", "Latency", "Cost (INR)", "Faithfulness", "Hallucination", "Overall Score"],
      ...(report.results ?? []).map((r: Record<string, unknown>) => [
        (r.models as { name: string })?.name ?? "",
        r.accuracy,
        r.latency,
        convertUsdToInr(Number(r.cost) || 0).toFixed(4),
        r.faithfulness_score,
        r.hallucination_score,
        r.overall_deepeval_score ?? r.score,
      ]),
    ];
    const csv = rows.map((row) => row.join(",")).join("\n");
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="report-${id}.csv"`,
      },
    });
  }

  const textReport = `
LLMBench Evaluation Report
==========================
Experiment: ${report.experimentName}
Dataset: ${report.datasetName}
Status: ${report.status}
Generated: ${report.generatedAt}

Results:
${(report.results ?? []).map((r: Record<string, unknown>) =>
  `- ${(r.models as { name: string })?.name}: Accuracy=${r.accuracy}, Latency=${r.latency}ms, Cost=${formatCurrency(Number(r.cost) || 0)}`
).join("\n")}

Recommendations:
${(report.recommendations ?? []).map((r: { category: string; modelName: string; reason: string }) =>
  `- ${r.category}: ${r.modelName} — ${r.reason}`
).join("\n")}
`.trim();

  return new NextResponse(textReport, {
    headers: {
      "Content-Type": "text/plain",
      "Content-Disposition": `attachment; filename="report-${id}.txt"`,
    },
  });
}
