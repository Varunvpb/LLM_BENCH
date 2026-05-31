-- LLMBench Phase 3 Migration: DeepEval Metrics, Dataset Extensions, Reports

-- Extend dataset_entries
ALTER TABLE public.dataset_entries
  ADD COLUMN IF NOT EXISTS explanation TEXT,
  ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS question_type TEXT DEFAULT 'short_answer'
    CHECK (question_type IN ('multiple_choice', 'short_answer', 'mixed'));

-- Extend datasets format constraint (drop and recreate)
ALTER TABLE public.datasets DROP CONSTRAINT IF EXISTS datasets_format_check;
ALTER TABLE public.datasets
  ADD CONSTRAINT datasets_format_check
  CHECK (format IN ('csv', 'json', 'manual', 'txt', 'pdf', 'generated'));

-- DeepEval metrics per response
CREATE TABLE IF NOT EXISTS public.evaluation_metrics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  response_id UUID REFERENCES public.responses(id) ON DELETE CASCADE,
  experiment_id UUID NOT NULL REFERENCES public.experiments(id) ON DELETE CASCADE,
  model_id UUID NOT NULL REFERENCES public.models(id) ON DELETE CASCADE,
  accuracy_score DECIMAL(5, 4) DEFAULT 0,
  relevance_score DECIMAL(5, 4) DEFAULT 0,
  faithfulness_score DECIMAL(5, 4) DEFAULT 0,
  hallucination_score DECIMAL(5, 4) DEFAULT 0,
  context_precision DECIMAL(5, 4) DEFAULT 0,
  context_recall DECIMAL(5, 4) DEFAULT 0,
  correctness_score DECIMAL(5, 4) DEFAULT 0,
  semantic_similarity DECIMAL(5, 4) DEFAULT 0,
  overall_score DECIMAL(5, 4) DEFAULT 0,
  evaluated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Extend results with DeepEval aggregates
ALTER TABLE public.results
  ADD COLUMN IF NOT EXISTS faithfulness_score DECIMAL(5, 4) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS hallucination_score DECIMAL(5, 4) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS relevance_score DECIMAL(5, 4) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS overall_deepeval_score DECIMAL(5, 4) DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_evaluation_metrics_experiment ON public.evaluation_metrics(experiment_id);
CREATE INDEX IF NOT EXISTS idx_evaluation_metrics_response ON public.evaluation_metrics(response_id);

ALTER TABLE public.evaluation_metrics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own evaluation metrics" ON public.evaluation_metrics FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.experiments WHERE id = experiment_id AND user_id = auth.uid()));
CREATE POLICY "Users can insert own evaluation metrics" ON public.evaluation_metrics FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM public.experiments WHERE id = experiment_id AND user_id = auth.uid()));
