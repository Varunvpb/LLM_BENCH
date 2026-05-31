-- LLMBench Phase 4 Migration: RAG, Prompt Optimization, Recommendations

CREATE EXTENSION IF NOT EXISTS vector;

-- RAG documents
CREATE TABLE IF NOT EXISTS public.rag_documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  file_type TEXT NOT NULL CHECK (file_type IN ('pdf', 'txt', 'docx')),
  content TEXT,
  chunk_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RAG chunks with vector embeddings (1536 dims for OpenAI)
CREATE TABLE IF NOT EXISTS public.rag_chunks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  document_id UUID NOT NULL REFERENCES public.rag_documents(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  chunk_index INTEGER NOT NULL,
  embedding vector(1536),
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RAG evaluation results
CREATE TABLE IF NOT EXISTS public.rag_evaluations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  document_id UUID NOT NULL REFERENCES public.rag_documents(id) ON DELETE CASCADE,
  model_id UUID REFERENCES public.models(id),
  model_name TEXT,
  query TEXT,
  answer TEXT,
  faithfulness DECIMAL(5, 4) DEFAULT 0,
  context_precision DECIMAL(5, 4) DEFAULT 0,
  context_recall DECIMAL(5, 4) DEFAULT 0,
  context_relevancy DECIMAL(5, 4) DEFAULT 0,
  answer_relevance DECIMAL(5, 4) DEFAULT 0,
  hallucination_score DECIMAL(5, 4) DEFAULT 0,
  overall_score DECIMAL(5, 4) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Prompt optimization history
CREATE TABLE IF NOT EXISTS public.prompt_optimizations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  original_prompt TEXT NOT NULL,
  optimized_prompt TEXT NOT NULL,
  optimization_goal TEXT NOT NULL,
  model_name TEXT,
  explanation TEXT,
  before_accuracy DECIMAL(5, 4),
  after_accuracy DECIMAL(5, 4),
  before_latency INTEGER,
  after_latency INTEGER,
  before_cost DECIMAL(10, 6),
  after_cost DECIMAL(10, 6),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rag_documents_user ON public.rag_documents(user_id);
CREATE INDEX IF NOT EXISTS idx_rag_chunks_document ON public.rag_chunks(document_id);
CREATE INDEX IF NOT EXISTS idx_rag_evaluations_user ON public.rag_evaluations(user_id);
CREATE INDEX IF NOT EXISTS idx_prompt_optimizations_user ON public.prompt_optimizations(user_id);

-- Vector similarity search function
CREATE OR REPLACE FUNCTION match_rag_chunks(
  query_embedding vector(1536),
  match_document_id UUID,
  match_count INT DEFAULT 5
)
RETURNS TABLE (id UUID, content TEXT, similarity FLOAT)
LANGUAGE plpgsql AS $$
BEGIN
  RETURN QUERY
  SELECT rc.id, rc.content, 1 - (rc.embedding <=> query_embedding) AS similarity
  FROM public.rag_chunks rc
  WHERE rc.document_id = match_document_id AND rc.embedding IS NOT NULL
  ORDER BY rc.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

ALTER TABLE public.rag_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rag_chunks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rag_evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prompt_optimizations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own rag documents" ON public.rag_documents FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users view own rag chunks" ON public.rag_chunks FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.rag_documents WHERE id = document_id AND user_id = auth.uid()));
CREATE POLICY "Users insert own rag chunks" ON public.rag_chunks FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM public.rag_documents WHERE id = document_id AND user_id = auth.uid()));
CREATE POLICY "Users manage own rag evaluations" ON public.rag_evaluations FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users manage own prompt optimizations" ON public.prompt_optimizations FOR ALL USING (auth.uid() = user_id);
