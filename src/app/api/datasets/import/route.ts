import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { parseFile } from "@/services/datasetGenerator/fileImportService";
import { generateFromContent } from "@/services/datasetGenerator/datasetGeneratorService";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const topic = (formData.get("topic") as string) ?? "Imported Content";
    const generateFromPdf = formData.get("generateFromPdf") === "true";
    const questionCount = parseInt((formData.get("questionCount") as string) ?? "10", 10);

    if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });

    const buffer = Buffer.from(await file.arrayBuffer());
    const parsed = await parseFile(buffer, file.type, file.name);

    let items = parsed.items ?? [];
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "txt";

    if (items.length === 0 && parsed.content && (ext === "pdf" || ext === "docx" || generateFromPdf)) {
      items = await generateFromContent(parsed.content, topic, questionCount);
    }

    if (items.length === 0 && parsed.content) {
      items = await generateFromContent(parsed.content, topic, Math.min(questionCount, 10));
    }

    if (items.length === 0) {
      return NextResponse.json({ error: "Could not extract dataset entries from file" }, { status: 400 });
    }

    const format = ["csv", "json", "txt", "pdf"].includes(ext) ? ext : "manual";
    const categories = [...new Set(items.map((i) => i.category))];

    const { data: dataset, error } = await supabase
      .from("datasets")
      .insert({
        user_id: user.id,
        name: `${topic} — ${file.name}`,
        description: `Imported from ${file.name}`,
        format,
        entry_count: items.length,
        categories,
      })
      .select()
      .single();

    if (error || !dataset) {
      return NextResponse.json({ error: error?.message ?? "Failed to create dataset" }, { status: 500 });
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

    return NextResponse.json({ datasetId: dataset.id, entryCount: items.length });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Import failed" },
      { status: 500 }
    );
  }
}
