-- LLMBench Phase 2 Migration
-- Adds token tracking fields to responses table
-- Run in Supabase SQL Editor after schema.sql

ALTER TABLE public.responses
  ADD COLUMN IF NOT EXISTS input_tokens INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS output_tokens INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_tokens INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS provider TEXT CHECK (provider IN ('OpenAI', 'Google'));

COMMENT ON COLUMN public.responses.input_tokens IS 'Input tokens consumed for this response';
COMMENT ON COLUMN public.responses.output_tokens IS 'Output tokens generated for this response';
COMMENT ON COLUMN public.responses.total_tokens IS 'Total tokens (input + output)';
COMMENT ON COLUMN public.responses.provider IS 'LLM provider that generated this response';
