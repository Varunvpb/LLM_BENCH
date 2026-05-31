# LLMBench — LLM Evaluation Framework

A modern SaaS platform for comparing and benchmarking Large Language Models (GPT, Gemini) on custom datasets with real API evaluation.

---

## Project Overview

LLMBench enables researchers and teams to run automated evaluations, track accuracy/latency/cost, and compare models via leaderboards.

**Architecture:** UI → Service Facades → Mock OR Supabase + Server-side LLM APIs

---

## Features

| Phase | Status | Highlights |
|-------|--------|------------|
| 1A | ✅ | Mock SaaS UI, demo accounts, charts |
| 1B | ✅ | Supabase auth, PostgreSQL, CRUD |
| 2 | ✅ | OpenAI + Gemini APIs, evaluation engine, token/cost tracking |
| 3 | ✅ | DeepEval metrics, AI dataset generator, reports, Leaderboard 2.0 |
| 4 | ✅ | RAG evaluation, prompt optimizer, AI recommendations |

---

## Tech Stack

Next.js 15 · TypeScript · TailwindCSS · Shadcn/UI · Zustand · Recharts · Supabase · OpenAI SDK · Google Generative AI

---

## Installation

```bash
cd d:\varun
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Environment Variables

```env
NEXT_PUBLIC_USE_MOCK=false

NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Server-side only — NEVER prefix with NEXT_PUBLIC_
OPENAI_API_KEY=sk-your-openai-key
GEMINI_API_KEY=your-gemini-api-key
```

---

## Phase 2 Setup

### OpenAI Setup

1. Create an account at [platform.openai.com](https://platform.openai.com)
2. Go to **API Keys** and generate a new secret key
3. Add to `.env.local`: `OPENAI_API_KEY=sk-...`
4. Restart the dev server (`npm run dev`)

Supported models: **GPT-4o**, **GPT-4.1**

### Gemini Setup

1. Create an account at [aistudio.google.com](https://aistudio.google.com)
2. Generate an API key
3. Add to `.env.local`: `GEMINI_API_KEY=...`
4. Restart the dev server

Supported models: **Gemini 2.5 Pro**, **Gemini 2.5 Flash**

### Database Migration (Phase 2)

Run in Supabase SQL Editor:

```sql
-- File: supabase/migrations/002_phase2_token_tracking.sql
```

This adds `input_tokens`, `output_tokens`, `total_tokens`, and `provider` to the `responses` table.

### Running Evaluations

1. Sign in (demo accounts or register)
2. Ensure dataset has entries
3. Create an experiment (select models + dataset)
4. Open experiment detail → click **Run Experiment**
5. Monitor progress bar and **Logs** tab
6. View **Responses** and **Metrics** when complete

### Cost Tracking

Costs are calculated server-side per response:

- **OpenAI:** Separate input/output rates per model (see `src/services/openai/openaiService.ts`)
- **Gemini:** Separate input/output rates per model (see `src/services/gemini/geminiService.ts`)

Stored per response: `input_tokens`, `output_tokens`, `total_tokens`, `cost`, `latency`, `provider`

Aggregated in `results` table per model per experiment.

---

## Mock Mode

Set `NEXT_PUBLIC_USE_MOCK=true` for offline UI testing without API keys. Run Experiment uses simulated responses.

---

## Supabase Setup

1. Create project at [supabase.com](https://supabase.com)
2. Run `supabase/schema.sql`
3. Run `supabase/migrations/002_phase2_token_tracking.sql` (if schema already deployed)
4. Create demo users and run `seed_demo_data()` from `supabase/seed.sql`
5. Set env vars and `NEXT_PUBLIC_USE_MOCK=false`

---

## Demo Accounts

| Email | Password | Role |
|-------|----------|------|
| demo1@llmeval.com | Demo@123 | Researcher |
| demo2@llmeval.com | Demo@123 | Analyst |
| demo3@llmeval.com | Demo@123 | Viewer |

---

## Folder Structure

```
src/
├── app/api/                    # Server routes (API keys stay here)
│   ├── experiments/[id]/run/
│   └── providers/status/
├── services/
│   ├── openai/                 # OpenAI client (server-only)
│   ├── gemini/                 # Gemini client (server-only)
│   ├── evaluation/             # Engine, scoring, mock runner
│   ├── mock/                   # Phase 1A implementations
│   └── supabase/               # Phase 1B implementations
└── ...
```

---

## Updating the Application

### Switch mock ↔ live

Change `NEXT_PUBLIC_USE_MOCK` in `.env.local` and restart.

### Add a new model

1. Add to `OPENAI_MODEL_REGISTRY` or `GEMINI_MODEL_REGISTRY`
2. Insert row in Supabase `models` table
3. Update `src/mock/models.ts` for mock mode

### Update dependencies

```bash
npm update
npm run build
```

---

## Troubleshooting

### API errors

- Verify keys in `.env.local` (no quotes, no trailing spaces)
- Restart dev server after changing env vars
- Check Models page — provider cards show Live/Offline status

### Rate limits

- Evaluation engine retries up to 3 times with exponential backoff
- Reduce dataset size or run fewer models per experiment

### Invalid keys

- OpenAI keys start with `sk-`
- Gemini keys from Google AI Studio
- Never use `NEXT_PUBLIC_` prefix for API keys

### Missing env variables

- `OPENAI_API_KEY` required for OpenAI models
- `GEMINI_API_KEY` required for Gemini models
- At least one provider key needed for real evaluation

### Empty responses after run

- Run migration `002_phase2_token_tracking.sql`
- Check Logs tab for error messages
- Verify dataset has entries

---

## Deployment (Vercel)

Set all env vars in Vercel dashboard including `OPENAI_API_KEY` and `GEMINI_API_KEY` as **encrypted** server env vars (not exposed to browser).

---

## Phase Roadmap

| Phase | Description |
|-------|-------------|
| 1A | Mock SaaS ✅ |
| 1B | Supabase ✅ |
| 2 | OpenAI + Gemini + Evaluation Engine ✅ |
| 3 | DeepEval, Dataset Generator, Reports, Leaderboard 2.0 ✅ |
| 4 | RAG Evaluation, Prompt Optimizer, Recommendations ✅ |

See `PROJECT_STATUS.md` and `PHASE3_PHASE4_COMPLETION_REPORT.md`.

---

## DeepEval Setup

Metrics run automatically on experiment execution via LLM-as-judge (GPT-4o-mini) with heuristic fallback. Run migration `supabase/migrations/003_phase3_deepeval_metrics.sql`.

---

## Dataset Generator

Sidebar → **AI Generator** (`/dashboard/datasets/generate`). Generate from topic, keywords, syllabus, or import CSV/JSON/TXT/PDF/DOCX.

---

## RAG Evaluation

Sidebar → **RAG Eval**. Upload documents, run queries, view faithfulness/context/hallucination metrics. Run migration `004_phase4_rag_prompt_recommendations.sql`.

---

## Prompt Optimization

Sidebar → **Prompt Optimizer**. Optimize prompts by accuracy, cost, latency, clarity, or reasoning goals.

---

## Vector Database Setup

Uses Supabase pgvector by default. Configure via `VECTOR_STORE_TYPE=supabase` in `.env.local`.

---

## License

MIT
