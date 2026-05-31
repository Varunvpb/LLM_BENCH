"use client";

import { useEffect, useState } from "react";
import { PageLoader } from "@/components/ui/loading";
import { StatCard } from "@/components/dashboard/stat-card";
import { DataTable, TableRow, TableCell } from "@/components/dashboard/data-table";
import { ProviderBadge } from "@/components/dashboard/status-badge";
import { MultiMetricChart } from "@/components/charts/metric-charts";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import * as evaluationService from "@/services/evaluationService";
import * as reportService from "@/services/reportService";
import type { LeaderboardEntryV2, ExperimentResult, ModelRecommendation } from "@/types";
import { formatPercent, formatCurrency } from "@/lib/utils";
import { Target, Clock, IndianRupee, Hash, Trophy, Medal } from "lucide-react";

export default function ResultsPage() {
  const [metrics, setMetrics] = useState<{ accuracy: number; latency: number; cost: number; questionsEvaluated: number } | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntryV2[]>([]);
  const [recommendations, setRecommendations] = useState<ModelRecommendation[]>([]);
  const [results, setResults] = useState<ExperimentResult[]>([]);
  const [providerFilter, setProviderFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [metricsRes, lbRes, resultsRes] = await Promise.all([
        evaluationService.getAggregateMetrics(),
        reportService.getLeaderboardV2(providerFilter !== "all" ? { provider: providerFilter } : undefined),
        evaluationService.getAllResults(),
      ]);
      if (metricsRes.data) setMetrics(metricsRes.data);
      if (lbRes.data) {
        setLeaderboard(lbRes.data.leaderboard);
        setRecommendations(lbRes.data.recommendations);
      }
      if (resultsRes.data) setResults(resultsRes.data);
      setLoading(false);
    }
    load();
  }, [providerFilter]);

  if (loading) return <PageLoader />;

  const chartData = results.map((r) => ({
    name: r.modelName,
    accuracy: r.accuracy,
    score: (r.overallDeepevalScore ?? r.score / 100),
  }));

  const rankIcons = [Trophy, Medal, Medal];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Results</h1>
          <p className="text-white/50 mt-1">Leaderboard 2.0 with DeepEval-weighted scoring</p>
        </div>
        <Select value={providerFilter} onValueChange={setProviderFilter}>
          <SelectTrigger className="w-[180px]"><SelectValue placeholder="Filter provider" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Providers</SelectItem>
            <SelectItem value="OpenAI">OpenAI</SelectItem>
            <SelectItem value="Google">Google</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Accuracy" value={metrics ? formatPercent(metrics.accuracy) : "—"} icon={Target} />
        <StatCard title="Avg Latency" value={metrics ? `${Math.round(metrics.latency)}ms` : "—"} icon={Clock} />
        <StatCard title="Total Cost" value={metrics ? formatCurrency(metrics.cost) : "—"} icon={IndianRupee} />
        <StatCard title="Questions Evaluated" value={metrics?.questionsEvaluated ?? 0} icon={Hash} />
      </div>

      {recommendations.length > 0 && (
        <div className="glass rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-semibold text-white">AI Recommendations</h2>
          {recommendations.slice(0, 3).map((rec) => (
            <div key={rec.category} className="flex items-start gap-3 text-sm">
              <Badge variant="outline">{rec.category}</Badge>
              <div>
                <span className="text-white font-medium">{rec.modelName}</span>
                <span className="text-white/50"> — {rec.reason}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        <div>
          <h2 className="text-xl font-semibold text-white mb-4">Leaderboard 2.0</h2>
          <div className="space-y-3">
            {leaderboard.map((entry, i) => {
              const RankIcon = rankIcons[i] ?? Hash;
              return (
                <div key={entry.modelId || entry.modelName} className="glass rounded-2xl p-5 flex items-center gap-4">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${i === 0 ? "bg-amber-500/20 text-amber-400" : "bg-white/5 text-white/50"}`}>
                    {i < 3 ? <RankIcon className="h-5 w-5" /> : <span className="font-bold">#{entry.rank}</span>}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white">{entry.modelName}</span>
                      <ProviderBadge provider={entry.provider} />
                    </div>
                    <p className="text-xs text-white/40 mt-0.5">
                      Faithfulness {formatPercent(entry.faithfulness)} · Hallucination {formatPercent(entry.hallucination)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold gradient-text">{(entry.weightedScore * 100).toFixed(1)}</p>
                    <p className="text-xs text-white/40">weighted score</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="glass rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Performance Overview</h2>
          {chartData.length > 0 ? <MultiMetricChart data={chartData} /> : <p className="text-white/50 text-center py-12">No data</p>}
        </div>
      </div>

      <div>
        <h2 className="text-xl font-semibold text-white mb-4">Comparison Table</h2>
        <DataTable
          columns={[
            { key: "model", label: "Model" },
            { key: "accuracy", label: "Accuracy" },
            { key: "faithfulness", label: "Faithfulness" },
            { key: "hallucination", label: "Hallucination" },
            { key: "latency", label: "Latency" },
            { key: "cost", label: "Cost" },
            { key: "score", label: "Score" },
          ]}
        >
          {results.map((r) => (
            <TableRow key={r.id}>
              <TableCell className="font-medium text-white">{r.modelName}</TableCell>
              <TableCell>{formatPercent(r.accuracy)}</TableCell>
              <TableCell>{r.faithfulnessScore != null ? formatPercent(r.faithfulnessScore) : "—"}</TableCell>
              <TableCell>{r.hallucinationScore != null ? formatPercent(r.hallucinationScore) : "—"}</TableCell>
              <TableCell>{r.latency}ms</TableCell>
              <TableCell>{formatCurrency(r.cost)}</TableCell>
              <TableCell><span className="gradient-text font-semibold">{r.score.toFixed(1)}</span></TableCell>
            </TableRow>
          ))}
        </DataTable>
      </div>
    </div>
  );
}
