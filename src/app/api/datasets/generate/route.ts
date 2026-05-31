import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateDataset } from "@/services/datasetGenerator/datasetGeneratorService";
import type { DatasetGenerateRequest } from "@/types";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = (await request.json()) as DatasetGenerateRequest & { datasetName?: string };
    const items = await generateDataset(body);

    const name = body.datasetName ?? `${body.topic} Benchmark`;
    const categories = [...new Set(items.map((i) => i.category))];

    const { data: dataset, error: dsError } = await supabase
      .from("datasets")
      .insert({
        user_id: user.id,
        name,
        description: `AI-generated dataset for ${body.topic}`,
        format: "generated",
        entry_count: items.length,
        categories,
      })
      .select()
      .single();

    if (dsError || !dataset) {
      return NextResponse.json({ error: dsError?.message ?? "Failed to create dataset" }, { status: 500 });
    }

    await supabase.from("dataset_entries").insert(
      items.map((item) => ({
        dataset_id: dataset.id,
        question: item.question,
        expected_answer: item.expectedAnswer,
        category: item.category,
        difficulty: item.difficulty === "Mixed" ? "Medium" : item.difficulty,
        explanation: item.explanation,
        tags: item.tags,
        question_type: item.questionType,
      }))
    );

    return NextResponse.json({ datasetId: dataset.id, entryCount: items.length, items });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Generation failed" },
      { status: 500 }
    );
  }
}
