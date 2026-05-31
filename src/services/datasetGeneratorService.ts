import type { DatasetGenerateRequest, ServiceResult } from "@/types";

export async function generateDataset(
  req: DatasetGenerateRequest & { datasetName?: string }
): Promise<ServiceResult<{ datasetId: string; entryCount: number }>> {
  try {
    const res = await fetch("/api/datasets/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req),
    });
    const data = await res.json();
    if (!res.ok) return { data: null, error: data.error ?? "Generation failed" };
    return { data: { datasetId: data.datasetId, entryCount: data.entryCount }, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : "Generation failed" };
  }
}

export async function importDatasetFile(
  file: File,
  options: { topic?: string; generateFromPdf?: boolean; questionCount?: number } = {}
): Promise<ServiceResult<{ datasetId: string; entryCount: number }>> {
  try {
    const formData = new FormData();
    formData.append("file", file);
    if (options.topic) formData.append("topic", options.topic);
    if (options.generateFromPdf) formData.append("generateFromPdf", "true");
    if (options.questionCount) formData.append("questionCount", String(options.questionCount));

    const res = await fetch("/api/datasets/import", { method: "POST", body: formData });
    const data = await res.json();
    if (!res.ok) return { data: null, error: data.error ?? "Import failed" };
    return { data: { datasetId: data.datasetId, entryCount: data.entryCount }, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : "Import failed" };
  }
}
