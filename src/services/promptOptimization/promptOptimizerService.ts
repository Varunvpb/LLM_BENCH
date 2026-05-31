import "server-only";

import OpenAI from "openai";
import { getOpenAIApiKey, isOpenAIConfigured } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";
import { generateModelResponse } from "@/services/evaluation/llmProvider";
import { scoreResponse } from "@/services/evaluation/scoring";
import type { PromptOptimizeRequest, ModelProvider } from "@/types";

const GOAL_INSTRUCTIONS: Record<PromptOptimizeRequest["goal"], string> = {
  accuracy: "Maximize factual accuracy and correctness.",
  cost: "Minimize token usage while preserving meaning.",
  latency: "Make the prompt concise for faster responses.",
  clarity: "Improve clarity and remove ambiguity.",
  reasoning: "Enhance step-by-step reasoning instructions.",
};

export async function optimizePrompt(
  userId: string,
  req: PromptOptimizeRequest
): Promise<{
  id: string;
  originalPrompt: string;
  optimizedPrompt: string;
  explanation: string;
  beforeAccuracy: number;
  afterAccuracy: number;
  beforeLatency: number;
  afterLatency: number;
  beforeCost: number;
  afterCost: number;
}> {
  if (!isOpenAIConfigured()) {
    throw new Error("OPENAI_API_KEY required for prompt optimization");
  }

  const client = new OpenAI({ apiKey: getOpenAIApiKey() });
  const metaPrompt = `Optimize this LLM prompt. Goal: ${GOAL_INSTRUCTIONS[req.goal]}

Original prompt:
${req.prompt}

Return JSON: {"optimizedPrompt":"...","explanation":"..."}`;

  const res = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: metaPrompt }],
    temperature: 0.5,
    max_tokens: 1024,
  });

  const text = res.choices[0]?.message?.content ?? "";
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("Failed to generate optimized prompt");

  const { optimizedPrompt, explanation } = JSON.parse(match[0]) as {
    optimizedPrompt: string;
    explanation: string;
  };

  const provider: ModelProvider = req.provider === "gemini" ? "Google" : "OpenAI";
  const testQuestion = "Explain the concept briefly in one sentence.";

  const before = await generateModelResponse(req.modelName, provider, req.prompt + "\n\n" + testQuestion);
  const after = await generateModelResponse(req.modelName, provider, optimizedPrompt + "\n\n" + testQuestion);

  const beforeAccuracy = scoreResponse("A clear concise explanation.", before.text);
  const afterAccuracy = scoreResponse("A clear concise explanation.", after.text);

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("prompt_optimizations")
    .insert({
      user_id: userId,
      original_prompt: req.prompt,
      optimized_prompt: optimizedPrompt,
      optimization_goal: req.goal,
      model_name: req.modelName,
      explanation,
      before_accuracy: beforeAccuracy,
      after_accuracy: afterAccuracy,
      before_latency: before.latencyMs,
      after_latency: after.latencyMs,
      before_cost: before.cost,
      after_cost: after.cost,
    })
    .select("id")
    .single();

  if (error || !data) throw new Error(error?.message ?? "Failed to save optimization");

  return {
    id: data.id,
    originalPrompt: req.prompt,
    optimizedPrompt,
    explanation,
    beforeAccuracy,
    afterAccuracy,
    beforeLatency: before.latencyMs,
    afterLatency: after.latencyMs,
    beforeCost: before.cost,
    afterCost: after.cost,
  };
}

export async function getOptimizationHistory(userId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("prompt_optimizations")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(20);
  return data ?? [];
}
