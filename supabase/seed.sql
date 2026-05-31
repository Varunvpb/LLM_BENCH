-- LLMBench Seed Data
-- Run AFTER schema.sql and AFTER creating demo users in Supabase Auth

-- Note: Demo users must be created via Supabase Auth first.
-- Use the Supabase dashboard or auth API to create:
--   demo1@llmeval.com / Demo@123 (Researcher)
--   demo2@llmeval.com / Demo@123 (Analyst)
--   demo3@llmeval.com / Demo@123 (Viewer)
-- Then update the user IDs below or use the seed script.

-- Seed Models
INSERT INTO public.models (id, name, provider, description, context_window, cost_per_1k_tokens, enabled) VALUES
  ('11111111-1111-1111-1111-111111111101', 'GPT-4o', 'OpenAI', 'OpenAI flagship multimodal model with strong reasoning.', 128000, 0.005, true),
  ('11111111-1111-1111-1111-111111111102', 'GPT-4.1', 'OpenAI', 'Latest GPT-4 iteration with improved instruction following.', 200000, 0.008, true),
  ('11111111-1111-1111-1111-111111111103', 'Gemini 2.5 Pro', 'Google', 'Google most capable model for complex reasoning.', 1000000, 0.0035, true),
  ('11111111-1111-1111-1111-111111111104', 'Gemini 2.5 Flash', 'Google', 'Fast and cost-efficient Gemini model.', 1000000, 0.00075, true)
ON CONFLICT (name) DO NOTHING;

-- Helper: Replace USER_ID_1 with actual demo1 user UUID after auth creation
-- This seed uses placeholder comments — run seed-data.ts script for automated seeding

-- Seed function for programmatic use
CREATE OR REPLACE FUNCTION seed_demo_data(demo1_id UUID, demo2_id UUID, demo3_id UUID)
RETURNS void AS $$
DECLARE
  ds_id UUID := '22222222-2222-2222-2222-222222222201';
  exp1_id UUID := '33333333-3333-3333-3333-333333333301';
  exp2_id UUID := '33333333-3333-3333-3333-333333333302';
  exp3_id UUID := '33333333-3333-3333-3333-333333333303';
  exp4_id UUID := '33333333-3333-3333-3333-333333333304';
  exp5_id UUID := '33333333-3333-3333-3333-333333333305';
BEGIN
  -- Update demo user profiles
  UPDATE public.users SET name = 'Alex Chen', role = 'Researcher', experiments_run = 12, datasets_created = 4 WHERE id = demo1_id;
  UPDATE public.users SET name = 'Sarah Mitchell', role = 'Analyst', experiments_run = 8, datasets_created = 2 WHERE id = demo2_id;
  UPDATE public.users SET name = 'James Wilson', role = 'Viewer', experiments_run = 3, datasets_created = 1 WHERE id = demo3_id;

  -- Seed dataset
  INSERT INTO public.datasets (id, user_id, name, description, format, entry_count, categories)
  VALUES (ds_id, demo1_id, 'General Knowledge Benchmark',
    'Comprehensive benchmark covering science, history, math, and reasoning.', 'json', 10,
    ARRAY['Science', 'History', 'Math', 'Geography', 'Technology'])
  ON CONFLICT (id) DO NOTHING;

  -- Seed dataset entries
  INSERT INTO public.dataset_entries (dataset_id, question, expected_answer, category, difficulty) VALUES
    (ds_id, 'What is the chemical symbol for gold?', 'Au', 'Science', 'Easy'),
    (ds_id, 'Who wrote Pride and Prejudice?', 'Jane Austen', 'History', 'Easy'),
    (ds_id, 'What is the derivative of x²?', '2x', 'Math', 'Medium'),
    (ds_id, 'What is the capital of Japan?', 'Tokyo', 'Geography', 'Easy'),
    (ds_id, 'Explain machine learning in one sentence.', 'Machine learning enables systems to learn from experience without explicit programming.', 'Technology', 'Medium'),
    (ds_id, 'What year did World War II end?', '1945', 'History', 'Easy'),
    (ds_id, 'Speed of light in vacuum (m/s)?', '299792458', 'Science', 'Hard'),
    (ds_id, 'Largest planet in solar system?', 'Jupiter', 'Science', 'Easy'),
    (ds_id, 'Haskell primary programming paradigm?', 'Functional programming', 'Technology', 'Hard'),
    (ds_id, 'What is the Pythagorean theorem?', 'a² + b² = c²', 'Math', 'Medium')
  ON CONFLICT DO NOTHING;

  -- Seed experiments
  INSERT INTO public.experiments (id, user_id, name, description, dataset_id, evaluation_type, status, progress, completed_at) VALUES
    (exp1_id, demo1_id, 'GPT vs Gemini — General Knowledge', 'Comparing models on general knowledge benchmark.', ds_id, 'Combined', 'Completed', 100, NOW() - INTERVAL '5 days'),
    (exp2_id, demo1_id, 'OpenAI Model Comparison', 'GPT-4o vs GPT-4.1 accuracy comparison.', ds_id, 'Accuracy', 'Completed', 100, NOW() - INTERVAL '3 days'),
    (exp3_id, demo2_id, 'Latency Benchmark — Flash Models', 'Measuring response latency.', ds_id, 'Latency', 'Running', 65, NULL),
    (exp4_id, demo1_id, 'Cost Analysis — Full Suite', 'Evaluating cost efficiency.', ds_id, 'Cost', 'Pending', 0, NULL),
    (exp5_id, demo3_id, 'Medical QA Evaluation', 'Testing medical knowledge.', ds_id, 'Accuracy', 'Failed', 45, NULL)
  ON CONFLICT (id) DO NOTHING;

  -- Experiment models
  INSERT INTO public.experiment_models (experiment_id, model_id) VALUES
    (exp1_id, '11111111-1111-1111-1111-111111111101'),
    (exp1_id, '11111111-1111-1111-1111-111111111103'),
    (exp1_id, '11111111-1111-1111-1111-111111111104'),
    (exp2_id, '11111111-1111-1111-1111-111111111101'),
    (exp2_id, '11111111-1111-1111-1111-111111111102')
  ON CONFLICT DO NOTHING;

  -- Results
  INSERT INTO public.results (experiment_id, model_id, accuracy, latency, cost, score, questions_evaluated) VALUES
    (exp1_id, '11111111-1111-1111-1111-111111111101', 0.92, 1240, 0.045, 88.5, 10),
    (exp1_id, '11111111-1111-1111-1111-111111111103', 0.94, 980, 0.032, 91.2, 10),
    (exp1_id, '11111111-1111-1111-1111-111111111104', 0.88, 420, 0.008, 85.0, 10),
    (exp2_id, '11111111-1111-1111-1111-111111111101', 0.91, 1180, 0.042, 87.8, 10),
    (exp2_id, '11111111-1111-1111-1111-111111111102', 0.95, 1050, 0.055, 92.1, 10)
  ON CONFLICT DO NOTHING;

  -- Responses
  INSERT INTO public.responses (experiment_id, model_id, question, expected_answer, generated_answer, score, latency, cost) VALUES
    (exp1_id, '11111111-1111-1111-1111-111111111101', 'What is the chemical symbol for gold?', 'Au', 'Au', 1.0, 890, 0.004),
    (exp1_id, '11111111-1111-1111-1111-111111111101', 'Who wrote Pride and Prejudice?', 'Jane Austen', 'Jane Austen', 1.0, 920, 0.004),
    (exp1_id, '11111111-1111-1111-1111-111111111103', 'What is the chemical symbol for gold?', 'Au', 'Au (from Latin aurum)', 1.0, 750, 0.003),
    (exp1_id, '11111111-1111-1111-1111-111111111103', 'What is the derivative of x²?', '2x', '2x', 1.0, 680, 0.003),
    (exp1_id, '11111111-1111-1111-1111-111111111104', 'What is the capital of Japan?', 'Tokyo', 'Tokyo', 1.0, 320, 0.001),
    (exp1_id, '11111111-1111-1111-1111-111111111104', 'What year did WWII end?', '1945', '1945', 1.0, 280, 0.001),
    (exp2_id, '11111111-1111-1111-1111-111111111102', 'What is the Pythagorean theorem?', 'a² + b² = c²', 'a² + b² = c²', 1.0, 950, 0.005),
    (exp2_id, '11111111-1111-1111-1111-111111111102', 'Speed of light in vacuum?', '299792458', 'Approximately 3×10⁸ m/s', 0.9, 1100, 0.006),
    (exp1_id, '11111111-1111-1111-1111-111111111101', 'Haskell programming paradigm?', 'Functional programming', 'Functional programming', 1.0, 1050, 0.005),
    (exp1_id, '11111111-1111-1111-1111-111111111104', 'Explain machine learning.', 'ML enables learning from experience.', 'ML allows computers to learn from data.', 0.85, 450, 0.002)
  ON CONFLICT DO NOTHING;

  -- Activity logs
  INSERT INTO public.activity_logs (user_id, action, entity_type, entity_id, entity_name) VALUES
    (demo1_id, 'completed', 'experiment', exp1_id, 'GPT vs Gemini — General Knowledge'),
    (demo1_id, 'created', 'dataset', ds_id, 'General Knowledge Benchmark'),
    (demo2_id, 'started', 'experiment', exp3_id, 'Latency Benchmark — Flash Models'),
    (demo1_id, 'completed', 'experiment', exp2_id, 'OpenAI Model Comparison'),
    (demo3_id, 'failed', 'experiment', exp5_id, 'Medical QA Evaluation');
END;
$$ LANGUAGE plpgsql;
