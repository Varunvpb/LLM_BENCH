"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LoadingSpinner } from "@/components/ui/loading";
import { Badge } from "@/components/ui/badge";
import * as promptService from "@/services/promptService";
import type { PromptOptimizeRequest } from "@/types";
import { formatPercent, formatCurrency } from "@/lib/utils";
import { Wand2, ArrowRight } from "lucide-react";
import { toast } from "sonner";

export default function PromptOptimizerPage() {
  const [prompt, setPrompt] = useState("");
  const [modelName, setModelName] = useState("GPT-4o");
  const [goal, setGoal] = useState<PromptOptimizeRequest["goal"]>("accuracy");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    originalPrompt: string;
    optimizedPrompt: string;
    explanation: string;
    beforeAccuracy: number;
    afterAccuracy: number;
    beforeLatency: number;
    afterLatency: number;
    beforeCost: number;
    afterCost: number;
  } | null>(null);

  async function handleOptimize(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim()) {
      toast.error("Enter a prompt");
      return;
    }
    setLoading(true);
    const { data, error } = await promptService.optimizePrompt({ prompt, modelName, goal });
    setLoading(false);
    if (error) {
      toast.error(error);
      return;
    }
    if (data) {
      setResult(data);
      toast.success("Prompt optimized successfully");
    }
  }

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          <Wand2 className="h-8 w-8 text-primary" /> Prompt Optimizer
        </h1>
        <p className="text-white/50 mt-1">AI-powered prompt improvement with benchmark comparison</p>
      </div>

      <form onSubmit={handleOptimize} className="glass rounded-2xl p-8 space-y-6">
        <div>
          <Label>Original Prompt</Label>
          <Textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Enter your prompt to optimize..."
            className="mt-1.5 min-h-[120px]"
          />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <Label>Model</Label>
            <Select value={modelName} onValueChange={setModelName}>
              <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="GPT-4o">GPT-4o</SelectItem>
                <SelectItem value="GPT-4.1">GPT-4.1</SelectItem>
                <SelectItem value="Gemini 2.5 Pro">Gemini 2.5 Pro</SelectItem>
                <SelectItem value="Gemini 2.5 Flash">Gemini 2.5 Flash</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Optimization Goal</Label>
            <Select value={goal} onValueChange={(v) => setGoal(v as PromptOptimizeRequest["goal"])}>
              <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="accuracy">Accuracy</SelectItem>
                <SelectItem value="cost">Cost</SelectItem>
                <SelectItem value="latency">Latency</SelectItem>
                <SelectItem value="clarity">Clarity</SelectItem>
                <SelectItem value="reasoning">Reasoning</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? <LoadingSpinner size="sm" /> : <><Wand2 className="h-4 w-4" /> Optimize Prompt</>}
        </Button>
      </form>

      {result && (
        <div className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="glass rounded-2xl p-6">
              <Badge variant="outline" className="mb-3">Original</Badge>
              <p className="text-sm text-white/80 whitespace-pre-wrap">{result.originalPrompt}</p>
            </div>
            <div className="glass rounded-2xl p-6 border-primary/20">
              <Badge className="mb-3">Optimized</Badge>
              <p className="text-sm text-white/80 whitespace-pre-wrap">{result.optimizedPrompt}</p>
            </div>
          </div>

          <div className="glass rounded-2xl p-6">
            <h3 className="font-semibold text-white mb-2">Improvement Explanation</h3>
            <p className="text-sm text-white/60">{result.explanation}</p>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div className="glass rounded-2xl p-5 text-center">
              <p className="text-xs text-white/50 mb-2">Accuracy</p>
              <div className="flex items-center justify-center gap-2">
                <span className="text-white">{formatPercent(result.beforeAccuracy)}</span>
                <ArrowRight className="h-4 w-4 text-primary" />
                <span className="gradient-text font-bold">{formatPercent(result.afterAccuracy)}</span>
              </div>
            </div>
            <div className="glass rounded-2xl p-5 text-center">
              <p className="text-xs text-white/50 mb-2">Latency</p>
              <div className="flex items-center justify-center gap-2">
                <span className="text-white">{result.beforeLatency}ms</span>
                <ArrowRight className="h-4 w-4 text-primary" />
                <span className="gradient-text font-bold">{result.afterLatency}ms</span>
              </div>
            </div>
            <div className="glass rounded-2xl p-5 text-center">
              <p className="text-xs text-white/50 mb-2">Cost</p>
              <div className="flex items-center justify-center gap-2">
                <span className="text-white">{formatCurrency(result.beforeCost)}</span>
                <ArrowRight className="h-4 w-4 text-primary" />
                <span className="gradient-text font-bold">{formatCurrency(result.afterCost)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
