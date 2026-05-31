import "server-only";

import type { ModelProvider } from "@/types";
import * as openaiService from "@/services/openai/openaiService";
import * as geminiService from "@/services/gemini/geminiService";

export interface UnifiedGenerationResult {
  text: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  cost: number;
  latencyMs: number;
  model: string;
  provider: ModelProvider;
}

export async function generateModelResponse(
  modelName: string,
  provider: ModelProvider,
  question: string
): Promise<UnifiedGenerationResult> {
  if (provider === "OpenAI") {
    if (!openaiService.validateModel(modelName)) {
      throw new Error(`OpenAI model not supported: ${modelName}`);
    }
    if (!openaiService.isConfigured()) {
      throw new Error("OPENAI_API_KEY is not configured");
    }
    const result = await openaiService.generateResponse(modelName, question);
    return { ...result, provider: "OpenAI" };
  }

  if (provider === "Google") {
    if (!geminiService.validateModel(modelName)) {
      throw new Error(`Gemini model not supported: ${modelName}`);
    }
    if (!geminiService.isConfigured()) {
      throw new Error("GEMINI_API_KEY is not configured");
    }
    const result = await geminiService.generateResponse(modelName, question);
    return { ...result, provider: "Google" };
  }

  throw new Error(`Unknown provider: ${provider}`);
}
