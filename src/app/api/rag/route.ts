import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { storeDocumentWithChunks } from "@/services/rag/documentProcessingService";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    if (!file) return NextResponse.json({ error: "No file" }, { status: 400 });

    const ext = file.name.split(".").pop()?.toLowerCase() ?? "txt";
    if (!["pdf", "txt", "docx"].includes(ext)) {
      return NextResponse.json({ error: "Supported: PDF, TXT, DOCX" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const { parseFile } = await import("@/services/datasetGenerator/fileImportService");
    const { content } = await parseFile(buffer, file.type, file.name);

    if (!content.trim()) {
      return NextResponse.json({ error: "Could not extract text from document" }, { status: 400 });
    }

    const docId = await storeDocumentWithChunks(
      user.id,
      file.name,
      ext as "pdf" | "txt" | "docx",
      content
    );

    return NextResponse.json({ documentId: docId, name: file.name });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data } = await supabase
      .from("rag_documents")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    return NextResponse.json({ documents: data ?? [] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed" },
      { status: 500 }
    );
  }
}
