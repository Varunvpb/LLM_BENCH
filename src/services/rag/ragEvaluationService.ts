import "server-only";

export { chunkText, generateEmbedding, storeDocumentWithChunks, retrieveChunks } from "./documentProcessingService";

import { retrieveChunks } from "./documentProcessingService";
import { createClient } from "@/lib/supabase/server";
import { generateModelResponse } from "@/services/evaluation/llmProvider";
import { runEvaluationPipeline } from "@/services/deepeval/evaluationPipeline";
import type { ModelProvider } from "@/types";

export async function runRagEvaluation(
  userId: string,
  documentId: string,
  query: string,
  modelName: string,
  provider: ModelProvider
): Promise<{ evaluationId: string; answer: string; scores: Record<string, number> }> {
  const contextChunks = await retrieveChunks(documentId, query);
  const context = contextChunks.join("\n\n");
  const prompt = `Use the following context to answer the question. If the answer is not in the context, say so briefly.

Context:
${context}

Question: ${query}`;

  const result = await generateModelResponse(modelName, provider, prompt);
  const { scores } = await runEvaluationPipeline({
    question: query,
    expectedAnswer: context.slice(0, 200),
    generatedAnswer: result.text,
    context,
  });

  const supabase = await createClient();
  const { data: evaluation, error } = await supabase
    .from("rag_evaluations")
    .insert({
      user_id: userId,
      document_id: documentId,
      model_name: modelName,
      query,
      answer: result.text,
      faithfulness: scores.faithfulnessScore,
      context_precision: scores.contextPrecision,
      context_recall: scores.contextRecall,
      context_relevancy: scores.relevanceScore,
      answer_relevance: scores.relevanceScore,
      hallucination_score: scores.hallucinationScore,
      overall_score: scores.overallScore,
    })
    .select("id")
    .single();

  if (error || !evaluation) throw new Error(error?.message ?? "Failed to save RAG evaluation");

  return {
    evaluationId: evaluation.id,
    answer: result.text,
    scores: {
      faithfulness: scores.faithfulnessScore,
      contextPrecision: scores.contextPrecision,
      contextRecall: scores.contextRecall,
      contextRelevancy: scores.relevanceScore,
      answerRelevance: scores.relevanceScore,
      hallucination: scores.hallucinationScore,
      overall: scores.overallScore,
    },
  };
}

export async function getRagEvaluations(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("rag_evaluations")
    .select("*, rag_documents(name)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []).map((r: Record<string, unknown>) => ({
    id: r.id as string,
    userId: r.user_id as string,
    documentId: r.document_id as string,
    documentName: (r.rag_documents as { name: string })?.name ?? "",
    modelName: r.model_name as string,
    query: r.query as string,
    answer: r.answer as string,
    faithfulness: Number(r.faithfulness),
    contextPrecision: Number(r.context_precision),
    contextRecall: Number(r.context_recall),
    contextRelevancy: Number(r.context_relevancy),
    answerRelevance: Number(r.answer_relevance),
    hallucinationScore: Number(r.hallucination_score),
    overallScore: Number(r.overall_score),
    createdAt: r.created_at as string,
  }));
}
