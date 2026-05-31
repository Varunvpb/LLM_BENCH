import { NextResponse } from "next/server";
import { isMockMode } from "@/lib/config";
import { runExperiment } from "@/services/evaluation/evaluationEngine";
import { runMockExperiment } from "@/services/evaluation/mockEvaluationEngine";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const result = isMockMode()
      ? await runMockExperiment(id)
      : await runExperiment(id);

    if (!result.success) {
      return NextResponse.json(result, { status: 400 });
    }

    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json(
      { success: false, experimentId: id, logs: [], error: message },
      { status: 500 }
    );
  }
}
