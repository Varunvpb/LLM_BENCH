export type DatasetFormat = "csv" | "json" | "manual" | "txt" | "pdf" | "generated";
export type Difficulty = "Easy" | "Medium" | "Hard" | "Mixed";
export type QuestionType = "multiple_choice" | "short_answer" | "mixed";

export interface DatasetEntry {
  id: string;
  datasetId: string;
  question: string;
  expectedAnswer: string;
  category: string;
  difficulty: Difficulty;
  explanation?: string;
  tags?: string[];
  questionType?: QuestionType;
}

export interface EvaluationMetrics {
  id: string;
  responseId?: string;
  experimentId: string;
  modelId: string;
  accuracyScore: number;
  relevanceScore: number;
  faithfulnessScore: number;
  hallucinationScore: number;
  contextPrecision: number;
  contextRecall: number;
  correctnessScore: number;
  semanticSimilarity: number;
  overallScore: number;
  evaluatedAt: string;
}

export interface LeaderboardFilters {
  provider?: ModelProvider;
  modelId?: string;
  dateFrom?: string;
  dateTo?: string;
  datasetId?: string;
  category?: string;
}

export interface LeaderboardEntryV2 extends LeaderboardEntry {
  faithfulness: number;
  hallucination: number;
  weightedScore: number;
}

export interface DatasetGenerateRequest {
  topic: string;
  questionCount: number;
  difficulty: Difficulty;
  questionType: QuestionType;
  keywords?: string;
  syllabus?: string;
  learningOutcomes?: string;
  provider?: "openai" | "gemini";
}

export interface GeneratedDatasetItem {
  question: string;
  expectedAnswer: string;
  category: string;
  difficulty: Difficulty;
  explanation: string;
  tags: string[];
  questionType: QuestionType;
}

export interface ExperimentReport {
  experimentId: string;
  experimentName: string;
  modelsTested: string[];
  datasetName: string;
  status: string;
  results: ExperimentResult[];
  metrics: EvaluationMetrics[];
  recommendations: ModelRecommendation[];
  generatedAt: string;
}

export interface ModelRecommendation {
  category: string;
  modelName: string;
  provider: ModelProvider;
  reason: string;
  score: number;
}

export interface RagDocument {
  id: string;
  userId: string;
  name: string;
  fileType: "pdf" | "txt" | "docx";
  content?: string;
  chunkCount: number;
  createdAt: string;
}

export interface RagEvaluation {
  id: string;
  userId: string;
  documentId: string;
  documentName?: string;
  modelId?: string;
  modelName?: string;
  query?: string;
  answer?: string;
  faithfulness: number;
  contextPrecision: number;
  contextRecall: number;
  contextRelevancy: number;
  answerRelevance: number;
  hallucinationScore: number;
  overallScore: number;
  createdAt: string;
}

export interface PromptOptimization {
  id: string;
  userId: string;
  originalPrompt: string;
  optimizedPrompt: string;
  optimizationGoal: string;
  modelName?: string;
  explanation?: string;
  beforeAccuracy?: number;
  afterAccuracy?: number;
  beforeLatency?: number;
  afterLatency?: number;
  beforeCost?: number;
  afterCost?: number;
  createdAt: string;
}

export interface PromptOptimizeRequest {
  prompt: string;
  modelName: string;
  goal: "accuracy" | "cost" | "latency" | "clarity" | "reasoning";
  provider?: "openai" | "gemini";
}

export interface DashboardRecommendations {
  recommendedModel: ModelRecommendation | null;
  mostCostEfficient: ModelRecommendation | null;
  highestAccuracy: ModelRecommendation | null;
  bestRagPerformer: ModelRecommendation | null;
}

// Re-export existing types below - append to index.ts

export type UserRole = "Researcher" | "Analyst" | "Viewer" | "Admin";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatarUrl?: string;
  joinDate: string;
  experimentsRun: number;
  datasetsCreated: number;
}

export type ModelProvider = "OpenAI" | "Google";

export interface LLMModel {
  id: string;
  name: string;
  provider: ModelProvider;
  description: string;
  contextWindow: number;
  costPer1kTokens: number;
  enabled: boolean;
  createdAt: string;
}

export interface Dataset {
  id: string;
  userId: string;
  name: string;
  description: string;
  format: DatasetFormat;
  entryCount: number;
  categories: string[];
  createdAt: string;
  updatedAt: string;
}

export type ExperimentStatus = "Pending" | "Running" | "Completed" | "Failed";
export type EvaluationType = "Accuracy" | "Latency" | "Cost" | "Combined";

export interface Experiment {
  id: string;
  userId: string;
  name: string;
  description: string;
  datasetId: string;
  datasetName: string;
  modelIds: string[];
  modelNames: string[];
  evaluationType: EvaluationType;
  status: ExperimentStatus;
  progress: number;
  createdAt: string;
  completedAt?: string;
}

export interface ExperimentResult {
  id: string;
  experimentId: string;
  modelId: string;
  modelName: string;
  accuracy: number;
  latency: number;
  cost: number;
  score: number;
  questionsEvaluated: number;
  faithfulnessScore?: number;
  hallucinationScore?: number;
  relevanceScore?: number;
  overallDeepevalScore?: number;
}

export interface Response {
  id: string;
  experimentId: string;
  modelId: string;
  modelName: string;
  question: string;
  expectedAnswer: string;
  generatedAnswer: string;
  score: number;
  latency: number;
  cost: number;
  inputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
  provider?: ModelProvider;
  metrics?: EvaluationMetrics;
}

export interface ProviderStatus {
  provider: ModelProvider;
  configured: boolean;
  available: boolean;
  models: string[];
}

export interface RunExperimentResponse {
  success: boolean;
  experimentId: string;
  logs: { timestamp: string; level: string; message: string }[];
  error?: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  action: string;
  entityType: string;
  entityId: string;
  entityName: string;
  timestamp: string;
}

export interface DashboardStats {
  totalExperiments: number;
  totalEvaluations: number;
  modelsCompared: number;
  recentActivity: ActivityLog[];
  recommendations?: DashboardRecommendations;
}

export interface LeaderboardEntry {
  rank: number;
  modelId: string;
  modelName: string;
  provider: ModelProvider;
  accuracy: number;
  latency: number;
  cost: number;
  score: number;
  experimentsCount: number;
}

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface RegisterData extends AuthCredentials {
  name: string;
  confirmPassword?: string;
}

export interface ServiceResult<T> {
  data: T | null;
  error: string | null;
}

export interface DemoAccount {
  email: string;
  password: string;
  role: UserRole;
  label: string;
}
