import "server-only";

import OpenAI from "openai";
import { getOpenAIApiKey, getGeminiApiKey, isOpenAIConfigured, isGeminiConfigured } from "@/lib/config";
import { GoogleGenerativeAI } from "@google/generative-ai";
import type { DatasetGenerateRequest, GeneratedDatasetItem, Difficulty, QuestionType } from "@/types";

const TOPICS = [
  "Machine Learning", "Operating Systems", "Computer Networks",
  "Databases", "Cybersecurity", "Electronics",
];

export { TOPICS };

function buildPrompt(req: DatasetGenerateRequest): string {
  let prompt = `Generate exactly ${req.questionCount} benchmark Q&A pairs for the topic: "${req.topic}".
Difficulty: ${req.difficulty}. Question type: ${req.questionType}.

Return ONLY a JSON array. Each item:
{"question":"...","expectedAnswer":"...","category":"${req.topic}","difficulty":"Easy|Medium|Hard","explanation":"...","tags":["tag1"],"questionType":"${req.questionType}"}`;

  if (req.keywords) prompt += `\nKeywords to include: ${req.keywords}`;
  if (req.syllabus) prompt += `\nSyllabus: ${req.syllabus}`;
  if (req.learningOutcomes) prompt += `\nLearning outcomes: ${req.learningOutcomes}`;

  return prompt;
}

function parseGeneratedItems(text: string, req: DatasetGenerateRequest): GeneratedDatasetItem[] {
  const match = text.match(/\[[\s\S]*\]/);
  if (!match) return [];
  const parsed = JSON.parse(match[0]) as GeneratedDatasetItem[];
  return parsed.slice(0, req.questionCount).map((item) => ({
    question: item.question,
    expectedAnswer: item.expectedAnswer,
    category: item.category || req.topic,
    difficulty: (item.difficulty as Difficulty) || (req.difficulty === "Mixed" ? "Medium" : req.difficulty),
    explanation: item.explanation || "",
    tags: item.tags || [req.topic],
    questionType: (item.questionType as QuestionType) || req.questionType,
  }));
}

async function generateWithOpenAI(prompt: string): Promise<string> {
  const client = new OpenAI({ apiKey: getOpenAIApiKey() });
  const res = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.7,
    max_tokens: 4096,
  });
  return res.choices[0]?.message?.content ?? "[]";
}

async function generateWithGemini(prompt: string): Promise<string> {
  const client = new GoogleGenerativeAI(getGeminiApiKey());
  const model = client.getGenerativeModel({ model: "gemini-2.0-flash" });
  const res = await model.generateContent(prompt);
  return res.response.text() ?? "[]";
}

export async function generateDataset(
  req: DatasetGenerateRequest
): Promise<GeneratedDatasetItem[]> {
  const prompt = buildPrompt(req);
  const useGemini = req.provider === "gemini" && isGeminiConfigured();
  const useOpenAI = !useGemini && isOpenAIConfigured();

  if (!useOpenAI && !useGemini) {
    throw new Error("No AI provider configured. Set OPENAI_API_KEY or GEMINI_API_KEY.");
  }

  const text = useGemini ? await generateWithGemini(prompt) : await generateWithOpenAI(prompt);
  const items = parseGeneratedItems(text, req);

  if (items.length === 0) {
    throw new Error("Failed to parse generated dataset. Try again.");
  }
  return items;
}

export async function generateFromContent(
  content: string,
  topic: string,
  questionCount: number
): Promise<GeneratedDatasetItem[]> {
  const truncated = content.slice(0, 12000);
  return generateDataset({
    topic,
    questionCount,
    difficulty: "Mixed",
    questionType: "mixed",
    syllabus: truncated,
  });
}
