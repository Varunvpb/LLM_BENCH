export function isMockMode(): boolean {
  return process.env.NEXT_PUBLIC_USE_MOCK !== "false";
}

export function getSupabaseUrl(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
}

export function getSupabaseAnonKey(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
}

export function isSupabaseConfigured(): boolean {
  return Boolean(getSupabaseUrl() && getSupabaseAnonKey());
}

export const DEMO_ACCOUNTS = [
  {
    email: "demo1@llmeval.com",
    password: "Demo@123",
    role: "Researcher" as const,
    label: "Demo 1 — Researcher",
  },
  {
    email: "demo2@llmeval.com",
    password: "Demo@123",
    role: "Analyst" as const,
    label: "Demo 2 — Analyst",
  },
  {
    email: "demo3@llmeval.com",
    password: "Demo@123",
    role: "Viewer" as const,
    label: "Demo 3 — Viewer",
  },
];

export const APP_NAME = "LLMBench";
export const APP_TAGLINE = "LLM Evaluation Framework";

export function getOpenAIApiKey(): string {
  return process.env.OPENAI_API_KEY ?? "";
}

export function getGeminiApiKey(): string {
  return process.env.GEMINI_API_KEY ?? "";
}

export function isOpenAIConfigured(): boolean {
  return Boolean(getOpenAIApiKey());
}

export function isGeminiConfigured(): boolean {
  return Boolean(getGeminiApiKey());
}

/** USD → INR rate for displaying API costs (stored in USD internally) */
export function getUsdToInrRate(): number {
  const rate = Number(process.env.NEXT_PUBLIC_USD_TO_INR);
  return Number.isFinite(rate) && rate > 0 ? rate : 83;
}
