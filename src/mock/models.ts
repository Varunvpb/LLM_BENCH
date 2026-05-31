import type { LLMModel } from "@/types";

export const mockModels: LLMModel[] = [
  {
    id: "model-gpt-4o",
    name: "GPT-4o",
    provider: "OpenAI",
    description: "OpenAI's flagship multimodal model with strong reasoning and vision capabilities.",
    contextWindow: 128000,
    costPer1kTokens: 0.005,
    enabled: true,
    createdAt: "2025-01-01T00:00:00Z",
  },
  {
    id: "model-gpt-4-1",
    name: "GPT-4.1",
    provider: "OpenAI",
    description: "Latest GPT-4 iteration with improved instruction following and reduced latency.",
    contextWindow: 200000,
    costPer1kTokens: 0.008,
    enabled: true,
    createdAt: "2025-02-01T00:00:00Z",
  },
  {
    id: "model-gemini-2-5-pro",
    name: "Gemini 2.5 Pro",
    provider: "Google",
    description: "Google's most capable model for complex reasoning and long-context tasks.",
    contextWindow: 1000000,
    costPer1kTokens: 0.0035,
    enabled: true,
    createdAt: "2025-01-15T00:00:00Z",
  },
  {
    id: "model-gemini-2-5-flash",
    name: "Gemini 2.5 Flash",
    provider: "Google",
    description: "Fast and cost-efficient Gemini model optimized for high-throughput evaluation.",
    contextWindow: 1000000,
    costPer1kTokens: 0.00075,
    enabled: true,
    createdAt: "2025-02-15T00:00:00Z",
  },
];
