import "server-only";

import OpenAI from "openai";
import { getOpenAIApiKey } from "@/lib/config";

/** Registry mapping display names to OpenAI API model IDs */
export const OPENAI_MODEL_REGISTRY: Record<
  string,
  { apiModel: string; inputCostPer1k: number; outputCostPer1k: number }
> = {
  "GPT-4o": {
    apiModel: "gpt-4o",
    inputCostPer1k: 0.0025,
    outputCostPer1k: 0.01,
  },
  "GPT-4.1": {
    apiModel: "gpt-4.1",
    inputCostPer1k: 0.002,
    outputCostPer1k: 0.008,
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
  provider: "OpenAI";
}

function getClient(): OpenAI {
  const apiKey = getOpenAIApiKey();
  if (!apiKey) throw new Error("OPENAI_API_KEY is not configured");
  return new OpenAI({ apiKey });
}

export function validateModel(modelName: string): boolean {
  return modelName in OPENAI_MODEL_REGISTRY;
}

export function calculateTokens(inputTokens: number, outputTokens: number): number {
  return inputTokens + outputTokens;
}

export function calculateCost(
  modelName: string,
  inputTokens: number,
  outputTokens: number
): number {
  const config = OPENAI_MODEL_REGISTRY[modelName];
  if (!config) return 0;
  return (
    (inputTokens / 1000) * config.inputCostPer1k +
    (outputTokens / 1000) * config.outputCostPer1k
  );
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function generateResponse(
  modelName: string,
  prompt: string,
  maxRetries = 3
): Promise<LLMGenerationResult> {
  if (!validateModel(modelName)) {
    throw new Error(`Unsupported OpenAI model: ${modelName}`);
  }

  const config = OPENAI_MODEL_REGISTRY[modelName];
  const client = getClient();
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const start = Date.now();
    try {
      const completion = await client.chat.completions.create({
        model: config.apiModel,
        messages: [
          {
            role: "system",
            content:
              "You are a helpful assistant. Answer concisely and accurately. Provide only the answer without extra explanation unless asked.",
          },
          { role: "user", content: prompt },
        ],
        temperature: 0.2,
        max_tokens: 1024,
      });

      const latencyMs = Date.now() - start;
      const text = completion.choices[0]?.message?.content?.trim() ?? "";
      const inputTokens = completion.usage?.prompt_tokens ?? calculateTokensEstimate(prompt);
      const outputTokens = completion.usage?.completion_tokens ?? calculateTokensEstimate(text);
      const totalTokens = calculateTokens(inputTokens, outputTokens);

      return {
        text,
        inputTokens,
        outputTokens,
        totalTokens,
        cost: calculateCost(modelName, inputTokens, outputTokens),
        latencyMs,
        model: modelName,
        provider: "OpenAI",
      };
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      const isRateLimit =
        lastError.message.includes("429") || lastError.message.toLowerCase().includes("rate");
      if (attempt < maxRetries - 1) {
        await sleep(isRateLimit ? 2000 * (attempt + 1) : 1000 * (attempt + 1));
        continue;
      }
    }
  }

  throw lastError ?? new Error("OpenAI request failed");
}

/** Rough token estimate when usage metadata is unavailable (~4 chars per token) */
function calculateTokensEstimate(text: string): number {
  return Math.max(1, Math.ceil(text.length / 4));
}

export function isConfigured(): boolean {
  return Boolean(getOpenAIApiKey());
}
