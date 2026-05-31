"use client";

import { useEffect, useState } from "react";
import { PageLoader } from "@/components/ui/loading";
import { EmptyState } from "@/components/ui/empty-state";
import { ProviderBadge } from "@/components/dashboard/status-badge";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import * as modelService from "@/services/modelService";
import * as providerService from "@/services/providerService";
import type { LLMModel, ProviderStatus } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { isMockMode } from "@/lib/config";
import { Cpu, Zap, CheckCircle2, XCircle } from "lucide-react";
import { toast } from "sonner";

export default function ModelsPage() {
  const [models, setModels] = useState<LLMModel[]>([]);
  const [providers, setProviders] = useState<ProviderStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const [modelsRes, providersRes] = await Promise.all([
        modelService.getModels(),
        providerService.getProviderStatus(),
      ]);
      if (modelsRes.data) setModels(modelsRes.data);
      if (providersRes.data) setProviders(providersRes.data);
      setLoading(false);
    }
    load();
  }, []);

  async function handleToggle(id: string, enabled: boolean) {
    setToggling(id);
    const { data, error } = await modelService.toggleModel(id, enabled);
    setToggling(null);
    if (error) {
      toast.error(error);
      return;
    }
    if (data) {
      setModels((prev) => prev.map((m) => (m.id === id ? data : m)));
      toast.success(`${data.name} ${enabled ? "enabled" : "disabled"}`);
    }
  }

  function getProviderStatus(provider: string): ProviderStatus | undefined {
    return providers.find((p) => p.provider === provider);
  }

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Models</h1>
        <p className="text-white/50 mt-1">Manage supported LLM models for evaluation</p>
      </div>

      {providers.length > 0 && (
        <div className="grid sm:grid-cols-2 gap-4">
          {providers.map((p) => (
            <div key={p.provider} className="glass rounded-2xl p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                {p.configured ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-400" />
                )}
                <div>
                  <p className="font-medium text-white">{p.provider}</p>
                  <p className="text-xs text-white/40">
                    {p.configured ? "API key configured" : "API key missing — add to .env.local"}
                  </p>
                </div>
              </div>
              <Badge variant={p.configured ? "success" : "error"}>
                {p.configured ? "Live" : "Offline"}
              </Badge>
            </div>
          ))}
        </div>
      )}

      {models.length === 0 ? (
        <EmptyState
          icon={Cpu}
          title="No models available"
          description="Models will appear here once configured."
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {models.map((model) => {
            const providerStatus = getProviderStatus(model.provider);
            const isLive = providerStatus?.configured ?? false;

            return (
              <div key={model.id} className="glass rounded-2xl p-6 hover:bg-white/6 transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 border border-primary/20">
                      <Zap className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-semibold text-white">{model.name}</h3>
                        <Badge variant={isLive ? "success" : "outline"} className="text-xs">
                          {isLive ? "Live" : "Offline"}
                        </Badge>
                      </div>
                      <ProviderBadge provider={model.provider} />
                    </div>
                  </div>
                  <Switch
                    checked={model.enabled}
                    onCheckedChange={(checked) => handleToggle(model.id, checked)}
                    disabled={toggling === model.id || (!isMockMode() && !isLive)}
                  />
                </div>
                <p className="text-sm text-white/50 mb-4">{model.description}</p>
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5">
                  <div>
                    <p className="text-xs text-white/40 mb-1">Context Window</p>
                    <p className="text-sm font-medium text-white">
                      {model.contextWindow.toLocaleString()} tokens
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-white/40 mb-1">Cost per 1K tokens (INR)</p>
                    <p className="text-sm font-medium text-white">
                      {formatCurrency(model.costPer1kTokens)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
