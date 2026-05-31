"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LoadingSpinner } from "@/components/ui/loading";
import * as datasetGenService from "@/services/datasetGeneratorService";
import type { Difficulty, QuestionType } from "@/types";
import { ArrowLeft, Sparkles, Upload } from "lucide-react";
import { toast } from "sonner";

const TOPICS = [
  "Machine Learning", "Operating Systems", "Computer Networks",
  "Databases", "Cybersecurity", "Electronics",
];

export default function DatasetGeneratePage() {
  const router = useRouter();
  const [topic, setTopic] = useState(TOPICS[0]);
  const [customTopic, setCustomTopic] = useState("");
  const [questionCount, setQuestionCount] = useState(10);
  const [difficulty, setDifficulty] = useState<Difficulty>("Medium");
  const [questionType, setQuestionType] = useState<QuestionType>("short_answer");
  const [keywords, setKeywords] = useState("");
  const [syllabus, setSyllabus] = useState("");
  const [learningOutcomes, setLearningOutcomes] = useState("");
  const [provider, setProvider] = useState<"openai" | "gemini">("openai");
  const [loading, setLoading] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importTopic, setImportTopic] = useState("");

  const finalTopic = topic === "Custom" ? customTopic : topic;

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!finalTopic) {
      toast.error("Please enter a topic");
      return;
    }
    setLoading(true);
    const { data, error } = await datasetGenService.generateDataset({
      topic: finalTopic,
      questionCount,
      difficulty,
      questionType,
      keywords: keywords || undefined,
      syllabus: syllabus || undefined,
      learningOutcomes: learningOutcomes || undefined,
      provider,
      datasetName: `${finalTopic} Benchmark`,
    });
    setLoading(false);
    if (error) {
      toast.error(error);
      return;
    }
    toast.success(`Generated ${data?.entryCount} questions`);
    router.push(`/dashboard/datasets/${data?.datasetId}`);
  }

  async function handleImport() {
    if (!importFile) {
      toast.error("Select a file");
      return;
    }
    setLoading(true);
    const ext = importFile.name.split(".").pop()?.toLowerCase();
    const { data, error } = await datasetGenService.importDatasetFile(importFile, {
      topic: importTopic || "Imported Dataset",
      generateFromPdf: ext === "pdf" || ext === "docx",
      questionCount: 25,
    });
    setLoading(false);
    if (error) {
      toast.error(error);
      return;
    }
    toast.success(`Imported ${data?.entryCount} entries`);
    router.push(`/dashboard/datasets/${data?.datasetId}`);
  }

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <Link href="/dashboard/datasets" className="inline-flex items-center gap-2 text-sm text-white/50 hover:text-white mb-4">
          <ArrowLeft className="h-4 w-4" /> Back to Datasets
        </Link>
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          <Sparkles className="h-8 w-8 text-primary" /> AI Dataset Generator
        </h1>
        <p className="text-white/50 mt-1">Generate benchmark datasets from topics, keywords, or uploaded files</p>
      </div>

      <form onSubmit={handleGenerate} className="glass rounded-2xl p-8 space-y-6">
        <h2 className="text-lg font-semibold text-white">Generate from Topic</h2>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <Label>Topic</Label>
            <Select value={topic} onValueChange={setTopic}>
              <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
              <SelectContent>
                {TOPICS.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                <SelectItem value="Custom">Custom Topic</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {topic === "Custom" && (
            <div>
              <Label>Custom Topic</Label>
              <Input value={customTopic} onChange={(e) => setCustomTopic(e.target.value)} className="mt-1.5" />
            </div>
          )}
          <div>
            <Label>Question Count</Label>
            <Select value={String(questionCount)} onValueChange={(v) => setQuestionCount(Number(v))}>
              <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
              <SelectContent>
                {[10, 25, 50, 100].map((n) => <SelectItem key={n} value={String(n)}>{n}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Difficulty</Label>
            <Select value={difficulty} onValueChange={(v) => setDifficulty(v as Difficulty)}>
              <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
              <SelectContent>
                {["Easy", "Medium", "Hard", "Mixed"].map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Question Type</Label>
            <Select value={questionType} onValueChange={(v) => setQuestionType(v as QuestionType)}>
              <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="multiple_choice">Multiple Choice</SelectItem>
                <SelectItem value="short_answer">Short Answer</SelectItem>
                <SelectItem value="mixed">Mixed</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>AI Provider</Label>
            <Select value={provider} onValueChange={(v) => setProvider(v as "openai" | "gemini")}>
              <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="openai">OpenAI</SelectItem>
                <SelectItem value="gemini">Gemini</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <Label>Keywords (optional)</Label>
          <Input value={keywords} onChange={(e) => setKeywords(e.target.value)} placeholder="neural networks, backpropagation..." className="mt-1.5" />
        </div>
        <div>
          <Label>Syllabus (optional)</Label>
          <Textarea value={syllabus} onChange={(e) => setSyllabus(e.target.value)} placeholder="Course syllabus or content outline..." className="mt-1.5" />
        </div>
        <div>
          <Label>Learning Outcomes (optional)</Label>
          <Textarea value={learningOutcomes} onChange={(e) => setLearningOutcomes(e.target.value)} placeholder="Students should be able to..." className="mt-1.5" />
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? <LoadingSpinner size="sm" /> : <><Sparkles className="h-4 w-4" /> Generate Dataset</>}
        </Button>
      </form>

      <div className="glass rounded-2xl p-8 space-y-4">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <Upload className="h-5 w-5 text-primary" /> Import from File
        </h2>
        <p className="text-sm text-white/50">Supports CSV, JSON, TXT, PDF, DOCX. PDF/DOCX will auto-generate questions from content.</p>
        <div>
          <Label>Topic / Subject</Label>
          <Input value={importTopic} onChange={(e) => setImportTopic(e.target.value)} placeholder="Operating Systems" className="mt-1.5" />
        </div>
        <Input type="file" accept=".csv,.json,.txt,.pdf,.docx" onChange={(e) => setImportFile(e.target.files?.[0] ?? null)} />
        <Button variant="secondary" onClick={handleImport} disabled={loading || !importFile} className="w-full">
          {loading ? <LoadingSpinner size="sm" /> : "Import & Generate"}
        </Button>
      </div>
    </div>
  );
}
