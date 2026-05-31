import type { RagEvaluation, ServiceResult, ModelProvider } from "@/types";

export async function uploadRagDocument(file: File): Promise<ServiceResult<{ documentId: string }>> {
  try {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/rag", { method: "POST", body: formData });
    const data = await res.json();
    if (!res.ok) return { data: null, error: data.error ?? "Upload failed" };
    return { data: { documentId: data.documentId }, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : "Upload failed" };
  }
}

export async function runRagEvaluation(
  documentId: string,
  query: string,
  modelName: string,
  provider: ModelProvider
): Promise<ServiceResult<{ evaluationId: string; answer: string; scores: Record<string, number> }>> {
  try {
    const res = await fetch("/api/rag/evaluate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ documentId, query, modelName, provider }),
    });
    const data = await res.json();
    if (!res.ok) return { data: null, error: data.error ?? "Evaluation failed" };
    return { data, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : "Evaluation failed" };
  }
}

export async function getRagEvaluations(): Promise<ServiceResult<RagEvaluation[]>> {
  try {
    const res = await fetch("/api/rag/evaluate");
    const data = await res.json();
    if (!res.ok) return { data: null, error: data.error ?? "Failed" };
    return { data: data.evaluations, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : "Failed" };
  }
}

export async function getRagDocuments(): Promise<ServiceResult<{ id: string; name: string; chunk_count: number }[]>> {
  try {
    const res = await fetch("/api/rag");
    const data = await res.json();
    if (!res.ok) return { data: null, error: data.error ?? "Failed" };
    return { data: data.documents, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : "Failed" };
  }
}
