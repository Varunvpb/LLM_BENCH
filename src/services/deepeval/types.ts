export interface DeepEvalInput {
  question: string;
  expectedAnswer: string;
  generatedAnswer: string;
  context?: string;
}

export interface DeepEvalScores {
  accuracyScore: number;
  relevanceScore: number;
  faithfulnessScore: number;
  hallucinationScore: number;
  contextPrecision: number;
  contextRecall: number;
  correctnessScore: number;
  semanticSimilarity: number;
  overallScore: number;
}
