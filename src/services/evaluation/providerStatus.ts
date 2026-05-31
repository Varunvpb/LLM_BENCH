import "server-only";

import { isMockMode } from "@/lib/config";
import { isOpenAIConfigured, isGeminiConfigured } from "@/lib/config";
import * as openaiService from "@/services/openai/openaiService";
import * as geminiService from "@/services/gemini/geminiService";
import type { ProviderStatus } from "@/types";

export function getProviderStatus(): ProviderStatus[] {
  return [
    {
      provider: "OpenAI",
      configured: isOpenAIConfigured(),
      models: Object.keys(openaiService.OPENAI_MODEL_REGISTRY),
      available: isOpenAIConfigured(),
    },
    {
      provider: "Google",
      configured: isGeminiConfigured(),
      models: Object.keys(geminiService.GEMINI_MODEL_REGISTRY),
      available: isGeminiConfigured(),
    },
  ];
}

export function canRunRealEvaluation(): boolean {
  if (isMockMode()) return true;
  return isOpenAIConfigured() || isGeminiConfigured();
}
