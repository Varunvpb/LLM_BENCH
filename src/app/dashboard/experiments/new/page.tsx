"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PageLoader } from "@/components/ui/loading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LoadingSpinner } from "@/components/ui/loading";
import { ProviderBadge } from "@/components/dashboard/status-badge";
import { useAuthStore } from "@/store/authStore";
import * as experimentService from "@/services/experimentService";
import * as datasetService from "@/services/datasetService";
import * as modelService from "@/services/modelService";
import type { Dataset, LLMModel, EvaluationType } from "@/types";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";

export default function NewExperimentPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [models, setModels] = useState<LLMModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [datasetId, setDatasetId] = useState("");
  const [evaluationType, setEvaluationType] = useState<EvaluationType>("Combined");
  const [selectedModels, setSelectedModels] = useState<string[]>([]);

  useEffect(() => {
    async function load() {
      if (!user) return;
      const [dsRes, modelRes] = await Promise.all([
        datasetService.getDatasets(user.id),
        modelService.getEnabledModels(),
      ]);
      if (dsRes.data) setDatasets(dsRes.data);
      if (modelRes.data) setModels(modelRes.data);
      setLoading(false);
    }
    load();
  }, [user]);

  function toggleModel(id: string) {
    setSelectedModels((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !name || !datasetId || selectedModels.length === 0) {
      toast.error("Please fill in all required fields and select at least one model");
      return;
    }
    setCreating(true);
    const { data, error } = await experimentService.createExperiment(user.id, {
      name,
      description,
      datasetId,
      modelIds: selectedModels,
      evaluationType,
    });
    setCreating(false);
    if (error) {
      toast.error(error);
      return;
    }
    if (data) {
      toast.success("Experiment created successfully");
      router.push(`/dashboard/experiments/${data.id}`);
    }
  }

  if (loading) return <PageLoader />;

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <Button variant="ghost" size="sm" onClick={() => router.back()} className="mb-4">
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <h1 className="text-3xl font-bold text-white">Create Experiment</h1>
        <p className="text-white/50 mt-1">Configure a new model evaluation experiment</p>
      </div>

      <form onSubmit={handleCreate} className="glass rounded-2xl p-8 space-y-6">
        <div>
          <Label>Experiment Name *</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="GPT vs Gemini Benchmark" className="mt-1.5" required />
        </div>
        <div>
          <Label>Description</Label>
          <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe your experiment..." className="mt-1.5" />
        </div>
        <div>
          <Label>Dataset *</Label>
          <Select value={datasetId} onValueChange={setDatasetId}>
            <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select a dataset" /></SelectTrigger>
            <SelectContent>
              {datasets.map((ds) => (
                <SelectItem key={ds.id} value={ds.id}>{ds.name} ({ds.entryCount} entries)</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Evaluation Type</Label>
          <Select value={evaluationType} onValueChange={(v) => setEvaluationType(v as EvaluationType)}>
            <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Accuracy">Accuracy</SelectItem>
              <SelectItem value="Latency">Latency</SelectItem>
              <SelectItem value="Cost">Cost</SelectItem>
              <SelectItem value="Combined">Combined</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Models *</Label>
          <div className="mt-2 space-y-2">
            {models.map((model) => (
              <label
                key={model.id}
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/3 p-3 cursor-pointer hover:bg-white/5 transition-colors"
              >
                <Checkbox
                  checked={selectedModels.includes(model.id)}
                  onCheckedChange={() => toggleModel(model.id)}
                />
                <div className="flex-1">
                  <span className="text-sm font-medium text-white">{model.name}</span>
                </div>
                <ProviderBadge provider={model.provider} />
              </label>
            ))}
          </div>
        </div>
        <Button type="submit" className="w-full" disabled={creating}>
          {creating ? <LoadingSpinner size="sm" /> : "Create Experiment"}
        </Button>
      </form>
    </div>
  );
}
