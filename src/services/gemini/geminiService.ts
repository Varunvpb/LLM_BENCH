import "server-only";

import { GoogleGenerativeAI } from "@google/generative-ai";
import { getGeminiApiKey } from "@/lib/config";

/** Registry mapping display names to Gemini API model IDs */
export const GEMINI_MODEL_REGISTRY: Record<
  string,
  { apiModel: string; inputCostPer1k: number; outputCostPer1k: number }
> = {
  "Gemini 2.5 Pro": {
    apiModel: "gemini-2.5-pro-preview-05-06",
    inputCostPer1k: 0.00125,
    outputCostPer1k: 0.01,
  },
  "Gemini 2.5 Flash": {
    apiModel: "gemini-2.5-flash-preview-05-20",
    inputCostPer1k: 0.00015,
    outputCostPer1k: 0.0006,
  },
};

export interface LLMGenerationResult {
  text: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  cost: number;
  latencyMs: number;
  model: string;
  provider: "Google";
}

function getClient(): GoogleGenerativeAI {
  const apiKey = getGeminiApiKey();
  if (!apiKey) throw new Error("GEMINI_API_KEY is not configured");
  return new GoogleGenerativeAI(apiKey);
}

export function validateModel(modelName: string): boolean {
  return modelName in GEMINI_MODEL_REGISTRY;
}

export function calculateTokens(inputTokens: number, outputTokens: number): number {
  return inputTokens + outputTokens;
}

export function calculateCost(
  modelName: string,
  inputTokens: number,
  outputTokens: number
): number {
  const config = GEMINI_MODEL_REGISTRY[modelName];
  if (!config) return 0;
  return (
    (inputTokens / 1000) * config.inputCostPer1k +
    (outputTokens / 1000) * config.outputCostPer1k
  );
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function estimateTokens(text: string): number {
  return Math.max(1, Math.ceil(text.length / 4));
}

export async function generateResponse(
  modelName: string,
  prompt: string,
  maxRetries = 3
): Promise<LLMGenerationResult> {
  if (!validateModel(modelName)) {
    throw new Error(`Unsupported Gemini model: ${modelName}`);
  }

  const config = GEMINI_MODEL_REGISTRY[modelName];
  const client = getClient();
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const start = Date.now();
    try {
      const model = client.getGenerativeModel({
        model: config.apiModel,
        generationConfig: { temperature: 0.2, maxOutputTokens: 1024 },
      });

      const result = await model.generateContent(
        `Answer concisely and accurately. Provide only the answer.\n\nQuestion: ${prompt}`
      );

      const latencyMs = Date.now() - start;
      const text = result.response.text()?.trim() ?? "";
      const usage = result.response.usageMetadata;
      const inputTokens = usage?.promptTokenCount ?? estimateTokens(prompt);
      const outputTokens = usage?.candidatesTokenCount ?? estimateTokens(text);
      const totalTokens = usage?.totalTokenCount ?? calculateTokens(inputTokens, outputTokens);

      return {
        text,
        inputTokens,
        outputTokens,
        totalTokens,
        cost: calculateCost(modelName, inputTokens, outputTokens),
        latencyMs,
        model: modelName,
        provider: "Google",
      };
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      const isRateLimit =
        lastError.message.includes("429") ||
        lastError.message.toLowerCase().includes("quota") ||
        lastError.message.toLowerCase().includes("rate");
      if (attempt < maxRetries - 1) {
        await sleep(isRateLimit ? 2000 * (attempt + 1) : 1000 * (attempt + 1));
        continue;
      }
    }
  }

  throw lastError ?? new Error("Gemini request failed");
}

export function isConfigured(): boolean {
  return Boolean(getGeminiApiKey());
}
