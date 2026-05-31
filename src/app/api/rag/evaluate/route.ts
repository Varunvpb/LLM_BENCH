import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { runRagEvaluation, getRagEvaluations } from "@/services/rag/ragEvaluationService";
import type { ModelProvider } from "@/types";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { documentId, query, modelName, provider } = await request.json();

    const result = await runRagEvaluation(
      user.id,
      documentId,
      query,
      modelName,
      (provider ?? "OpenAI") as ModelProvider
    );

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "RAG evaluation failed" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const evaluations = await getRagEvaluations(user.id);
    return NextResponse.json({ evaluations });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed" },
      { status: 500 }
    );
  }
}
