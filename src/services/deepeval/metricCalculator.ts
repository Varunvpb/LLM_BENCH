import "server-only";

import { scoreResponse } from "@/services/evaluation/scoring";
import { isOpenAIConfigured, getOpenAIApiKey } from "@/lib/config";
import OpenAI from "openai";
import type { DeepEvalInput, DeepEvalScores } from "./types";

export type { DeepEvalInput, DeepEvalScores };

function normalize(s: string): string {
  return s.toLowerCase().trim().replace(/\s+/g, " ");
}

function wordOverlap(a: string, b: string): number {
  const wa = new Set(normalize(a).split(" ").filter(Boolean));
  const wb = normalize(b).split(" ").filter(Boolean);
  if (wa.size === 0) return 0;
  return wb.filter((w) => wa.has(w)).length / wa.size;
}

export function calculateHeuristicMetrics(input: DeepEvalInput): DeepEvalScores {
  const accuracy = scoreResponse(input.expectedAnswer, input.generatedAnswer);
  const semanticSimilarity = wordOverlap(input.expectedAnswer, input.generatedAnswer);
  const correctness = (accuracy + semanticSimilarity) / 2;

  const genNorm = normalize(input.generatedAnswer);
  const expWords = normalize(input.expectedAnswer).split(" ").filter(Boolean);
  const extraWords = genNorm.split(" ").filter((w) => !expWords.includes(w)).length;
  const hallucination = Math.min(1, extraWords / Math.max(genNorm.split(" ").length, 1));

  const relevance = semanticSimilarity > 0.3 ? Math.min(1, semanticSimilarity + 0.2) : semanticSimilarity;
  const faithfulness = input.context
    ? wordOverlap(input.context, input.generatedAnswer)
    : correctness;

  const contextPrecision = input.context ? wordOverlap(input.context, input.expectedAnswer) : 0.5;
  const contextRecall = input.context ? wordOverlap(input.expectedAnswer, input.context) : 0.5;

  const overall =
    accuracy * 0.25 +
    relevance * 0.15 +
    faithfulness * 0.2 +
    (1 - hallucination) * 0.15 +
    correctness * 0.15 +
    semanticSimilarity * 0.1;

  return {
    accuracyScore: accuracy,
    relevanceScore: relevance,
    faithfulnessScore: faithfulness,
    hallucinationScore: hallucination,
    contextPrecision,
    contextRecall,
    correctnessScore: correctness,
    semanticSimilarity,
    overallScore: Math.min(1, overall),
  };
}

async function calculateLLMJudgeMetrics(input: DeepEvalInput): Promise<DeepEvalScores | null> {
  if (!isOpenAIConfigured()) return null;

  const client = new OpenAI({ apiKey: getOpenAIApiKey() });
  const prompt = `Evaluate this LLM response. Return ONLY valid JSON with scores 0-1 for each metric.

Question: ${input.question}
Expected: ${input.expectedAnswer}
Generated: ${input.generatedAnswer}
${input.context ? `Context: ${input.context.slice(0, 500)}` : ""}

JSON format:
{"accuracyScore":0.9,"relevanceScore":0.85,"faithfulnessScore":0.9,"hallucinationScore":0.1,"contextPrecision":0.8,"contextRecall":0.75,"correctnessScore":0.88,"semanticSimilarity":0.82,"overallScore":0.86}`;

  try {
    const res = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0,
      max_tokens: 300,
    });
    const text = res.choices[0]?.message?.content ?? "";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;
    const parsed = JSON.parse(jsonMatch[0]) as DeepEvalScores;
    return {
      accuracyScore: clamp(parsed.accuracyScore),
      relevanceScore: clamp(parsed.relevanceScore),
      faithfulnessScore: clamp(parsed.faithfulnessScore),
      hallucinationScore: clamp(parsed.hallucinationScore),
      contextPrecision: clamp(parsed.contextPrecision),
      contextRecall: clamp(parsed.contextRecall),
      correctnessScore: clamp(parsed.correctnessScore),
      semanticSimilarity: clamp(parsed.semanticSimilarity),
      overallScore: clamp(parsed.overallScore),
    };
  } catch {
    return null;
  }
}

function clamp(n: number): number {
  if (typeof n !== "number" || isNaN(n)) return 0;
  return Math.max(0, Math.min(1, n));
}

export async function calculateAllMetrics(input: DeepEvalInput): Promise<DeepEvalScores> {
  const llmScores = await calculateLLMJudgeMetrics(input);
  if (llmScores) return llmScores;
  return calculateHeuristicMetrics(input);
}

export function aggregateMetrics(scores: DeepEvalScores[]): DeepEvalScores {
  if (scores.length === 0) {
    return {
      accuracyScore: 0, relevanceScore: 0, faithfulnessScore: 0, hallucinationScore: 0,
      contextPrecision: 0, contextRecall: 0, correctnessScore: 0, semanticSimilarity: 0, overallScore: 0,
    };
  }
  const avg = (key: keyof DeepEvalScores) =>
    scores.reduce((s, m) => s + m[key], 0) / scores.length;
  return {
    accuracyScore: avg("accuracyScore"),
    relevanceScore: avg("relevanceScore"),
    faithfulnessScore: avg("faithfulnessScore"),
    hallucinationScore: avg("hallucinationScore"),
    contextPrecision: avg("contextPrecision"),
    contextRecall: avg("contextRecall"),
    correctnessScore: avg("correctnessScore"),
    semanticSimilarity: avg("semanticSimilarity"),
    overallScore: avg("overallScore"),
  };
}
