import "server-only";

import type { GeneratedDatasetItem } from "@/types";

export async function parseCSV(content: string): Promise<GeneratedDatasetItem[]> {
  const lines = content.trim().split("\n");
  if (lines.length < 2) throw new Error("CSV must have header and at least one row");

  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
  const qIdx = headers.findIndex((h) => h.includes("question"));
  const aIdx = headers.findIndex((h) => h.includes("answer") || h.includes("expected"));
  const catIdx = headers.findIndex((h) => h.includes("category"));
  const diffIdx = headers.findIndex((h) => h.includes("difficulty"));

  if (qIdx === -1 || aIdx === -1) {
    throw new Error("CSV must have question and expected_answer columns");
  }

  return lines.slice(1).filter(Boolean).map((line) => {
    const cols = line.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
    return {
      question: cols[qIdx] ?? "",
      expectedAnswer: cols[aIdx] ?? "",
      category: catIdx >= 0 ? cols[catIdx] : "General",
      difficulty: (diffIdx >= 0 ? cols[diffIdx] : "Medium") as GeneratedDatasetItem["difficulty"],
      explanation: "",
      tags: [],
      questionType: "short_answer" as const,
    };
  }).filter((e) => e.question && e.expectedAnswer);
}

export async function parseJSON(content: string): Promise<GeneratedDatasetItem[]> {
  const parsed = JSON.parse(content);
  const arr = Array.isArray(parsed) ? parsed : parsed.entries ?? parsed.data ?? [];
  return arr.map((item: Record<string, string>) => ({
    question: item.question ?? item.Question ?? "",
    expectedAnswer: item.expectedAnswer ?? item.expected_answer ?? item.answer ?? "",
    category: item.category ?? item.Category ?? "General",
    difficulty: (item.difficulty ?? "Medium") as GeneratedDatasetItem["difficulty"],
    explanation: item.explanation ?? "",
    tags: item.tags ?? [],
    questionType: (item.questionType ?? "short_answer") as GeneratedDatasetItem["questionType"],
  })).filter((e: GeneratedDatasetItem) => e.question && e.expectedAnswer);
}

export async function parseTXT(content: string): Promise<GeneratedDatasetItem[]> {
  const blocks = content.split(/\n\s*\n/).filter(Boolean);
  return blocks.map((block, i) => {
    const lines = block.split("\n").filter(Boolean);
    return {
      question: lines[0]?.replace(/^Q:\s*/i, "") ?? `Question ${i + 1}`,
      expectedAnswer: lines[1]?.replace(/^A:\s*/i, "") ?? lines.slice(1).join(" "),
      category: "Imported",
      difficulty: "Medium" as const,
      explanation: "",
      tags: ["txt-import"],
      questionType: "short_answer" as const,
    };
  }).filter((e) => e.question && e.expectedAnswer);
}

export async function extractPDFText(buffer: Buffer): Promise<string> {
  const pdfParse = (await import("pdf-parse")).default;
  const data = await pdfParse(buffer);
  return data.text ?? "";
}

export async function extractDOCXText(buffer: Buffer): Promise<string> {
  const mammoth = await import("mammoth");
  const result = await mammoth.extractRawText({ buffer });
  return result.value ?? "";
}

export async function parseFile(
  buffer: Buffer,
  fileType: string,
  fileName: string
): Promise<{ content: string; items?: GeneratedDatasetItem[] }> {
  const ext = (fileType.toLowerCase() || fileName.split(".").pop()?.toLowerCase()) ?? "";

  if (ext === "csv" || ext === "text/csv") {
    const content = buffer.toString("utf-8");
    return { content, items: await parseCSV(content) };
  }
  if (ext === "json" || ext === "application/json") {
    const content = buffer.toString("utf-8");
    return { content, items: await parseJSON(content) };
  }
  if (ext === "txt" || ext === "text/plain") {
    const content = buffer.toString("utf-8");
    return { content, items: await parseTXT(content) };
  }
  if (ext === "pdf" || ext === "application/pdf") {
    const content = await extractPDFText(buffer);
    return { content };
  }
  if (ext === "docx" || ext === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
    const content = await extractDOCXText(buffer);
    return { content };
  }

  throw new Error(`Unsupported file type: ${ext}`);
}
