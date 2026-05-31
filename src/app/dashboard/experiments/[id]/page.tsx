"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { PageLoader, LoadingSpinner } from "@/components/ui/loading";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { DataTable, TableRow, TableCell } from "@/components/dashboard/data-table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { AccuracyChart, LatencyChart, CostChart } from "@/components/charts/metric-charts";
import * as experimentService from "@/services/experimentService";
import * as evaluationService from "@/services/evaluationService";
import type { Experiment, ExperimentResult, Response, RunExperimentResponse } from "@/types";
import { formatDateTime, formatPercent, formatCurrency } from "@/lib/utils";
import { ArrowLeft, FlaskConical, Play, RefreshCw, Download } from "lucide-react";
import { toast } from "sonner";
import * as reportService from "@/services/reportService";

export default function ExperimentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [experiment, setExperiment] = useState<Experiment | null>(null);
  const [results, setResults] = useState<ExperimentResult[]>([]);
  const [responses, setResponses] = useState<Response[]>([]);
  const [logs, setLogs] = useState<RunExperimentResponse["logs"]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);

  const loadData = useCallback(async () => {
    const [expRes, resultsRes, responsesRes] = await Promise.all([
      experimentService.getExperimentById(id),
      evaluationService.getResultsByExperiment(id),
      evaluationService.getResponsesByExperiment(id),
    ]);
    if (expRes.data) setExperiment(expRes.data);
    if (resultsRes.data) setResults(resultsRes.data);
    if (responsesRes.data) setResponses(responsesRes.data);
    setLoading(false);
    return expRes.data;
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!experiment || experiment.status !== "Running") return;
    const interval = setInterval(async () => {
      const exp = await loadData();
      if (exp && exp.status !== "Running") {
        clearInterval(interval);
        setRunning(false);
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [experiment?.status, loadData, experiment]);

  async function handleRun() {
    setRunning(true);
    toast.loading("Starting evaluation...");
    const { data, error } = await experimentService.runExperiment(id);
    toast.dismiss();

    if (error) {
      toast.error(error);
      setRunning(false);
      return;
    }

    if (data?.logs) setLogs(data.logs);

    if (data?.success) {
      toast.success("Evaluation completed successfully");
    } else {
      toast.error(data?.error ?? "Evaluation failed");
    }

    await loadData();
    setRunning(false);
  }

  if (loading) return <PageLoader />;

  if (!experiment) {
    return (
      <EmptyState
        icon={FlaskConical}
        title="Experiment not found"
        description="The requested experiment could not be found."
        action={<Button onClick={() => router.push("/dashboard/experiments")}>Back to Experiments</Button>}
      />
    );
  }

  const canRun =
    experiment.status === "Pending" ||
    experiment.status === "Failed" ||
    experiment.status === "Completed";

  const chartData = results.map((r) => ({
    name: r.modelName,
    accuracy: r.accuracy,
    latency: r.latency,
    cost: r.cost,
  }));

  const displayLogs =
    logs.length > 0
      ? logs
      : [
          { timestamp: experiment.createdAt, level: "INFO", message: "Experiment created" },
          ...(experiment.status !== "Pending"
            ? [{ timestamp: experiment.createdAt, level: "INFO", message: "Evaluation started" }]
            : []),
          ...(experiment.status === "Completed"
            ? [
                {
                  timestamp: experiment.completedAt ?? experiment.createdAt,
                  level: "INFO",
                  message: "Evaluation completed successfully",
                },
              ]
            : []),
          ...(experiment.status === "Failed"
            ? [{ timestamp: experiment.createdAt, level: "ERROR", message: "Evaluation failed" }]
            : []),
          ...(experiment.status === "Running"
            ? [
                {
                  timestamp: new Date().toISOString(),
                  level: "INFO",
                  message: `Progress: ${experiment.progress}%`,
                },
              ]
            : []),
        ];

  return (
    <div className="space-y-8">
      <div>
        <Button variant="ghost" size="sm" onClick={() => router.back()} className="mb-4">
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white">{experiment.name}</h1>
            <p className="text-white/50 mt-1">{experiment.description}</p>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={experiment.status} />
            {canRun && (
              <Button onClick={handleRun} disabled={running || experiment.status === "Running"}>
                {running || experiment.status === "Running" ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
                {experiment.status === "Completed" ? "Re-run" : "Run Experiment"}
              </Button>
            )}
            <Button variant="outline" size="icon" onClick={() => loadData()} disabled={running}>
              <RefreshCw className="h-4 w-4" />
            </Button>
            {experiment.status === "Completed" && (
              <>
                <Button variant="secondary" size="sm" onClick={() => reportService.downloadExperimentReport(id, "csv")}>
                  <Download className="h-4 w-4" /> CSV
                </Button>
                <Button variant="secondary" size="sm" onClick={() => reportService.downloadExperimentReport(id, "pdf")}>
                  <Download className="h-4 w-4" /> Report
                </Button>
              </>
            )}
          </div>
        </div>
        {experiment.status === "Running" && (
          <div className="mt-4 w-full h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-500"
              style={{ width: `${experiment.progress}%` }}
            />
          </div>
        )}
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="responses">Responses</TabsTrigger>
          <TabsTrigger value="metrics">Metrics</TabsTrigger>
          <TabsTrigger value="logs">Logs</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="glass rounded-2xl p-6 space-y-4">
              <h3 className="font-semibold text-white">Summary</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-white/50">Status</span>
                  <StatusBadge status={experiment.status} />
                </div>
                <div className="flex justify-between">
                  <span className="text-white/50">Evaluation Type</span>
                  <span className="text-white">{experiment.evaluationType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/50">Progress</span>
                  <span className="text-white">{experiment.progress}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/50">Created</span>
                  <span className="text-white">{formatDateTime(experiment.createdAt)}</span>
                </div>
                {experiment.completedAt && (
                  <div className="flex justify-between">
                    <span className="text-white/50">Completed</span>
                    <span className="text-white">{formatDateTime(experiment.completedAt)}</span>
                  </div>
                )}
              </div>
            </div>
            <div className="glass rounded-2xl p-6 space-y-4">
              <h3 className="font-semibold text-white">Dataset</h3>
              <p className="text-white">{experiment.datasetName}</p>
              <h3 className="font-semibold text-white pt-2">Models</h3>
              <div className="flex flex-wrap gap-2">
                {experiment.modelNames.map((name) => (
                  <Badge key={name} variant="outline">
                    {name}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="responses">
          {responses.length === 0 ? (
            <EmptyState
              icon={FlaskConical}
              title="No responses yet"
              description="Run the experiment to generate real model responses."
              action={
                canRun ? (
                  <Button onClick={handleRun} disabled={running}>
                    <Play className="h-4 w-4" /> Run Experiment
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <DataTable
              columns={[
                { key: "model", label: "Model" },
                { key: "question", label: "Question" },
                { key: "expected", label: "Expected" },
                { key: "generated", label: "Generated" },
                { key: "score", label: "Score" },
                { key: "tokens", label: "Tokens" },
                { key: "cost", label: "Cost" },
              ]}
            >
              {responses.map((r) => (
                <TableRow key={r.id}>
                  <TableCell>{r.modelName}</TableCell>
                  <TableCell className="max-w-[180px] truncate">{r.question}</TableCell>
                  <TableCell className="max-w-[120px] truncate">{r.expectedAnswer}</TableCell>
                  <TableCell className="max-w-[180px] truncate">{r.generatedAnswer}</TableCell>
                  <TableCell>
                    <Badge variant={r.score >= 0.9 ? "success" : r.score >= 0.7 ? "warning" : "error"}>
                      {(r.score * 100).toFixed(0)}%
                    </Badge>
                  </TableCell>
                  <TableCell className="text-white/60 text-xs">
                    {r.totalTokens ?? "—"}
                    {r.inputTokens != null && (
                      <span className="block text-white/30">
                        {r.inputTokens} in / {r.outputTokens} out
                      </span>
                    )}
                  </TableCell>
                  <TableCell>{formatCurrency(r.cost)}</TableCell>
                </TableRow>
              ))}
            </DataTable>
          )}
        </TabsContent>

        <TabsContent value="metrics">
          {results.length === 0 ? (
            <EmptyState
              icon={FlaskConical}
              title="No metrics yet"
              description="Metrics will be available after evaluation completes."
            />
          ) : (
            <div className="space-y-6">
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {results.map((r) => (
                  <div key={r.id} className="glass rounded-2xl p-5">
                    <p className="text-sm text-white/50">{r.modelName}</p>
                    <p className="text-2xl font-bold text-white mt-1">{formatPercent(r.accuracy)}</p>
                    <p className="text-xs text-white/40 mt-1">
                      {r.latency}ms · {formatCurrency(r.cost)}
                    </p>
                  </div>
                ))}
              </div>
              <div className="grid lg:grid-cols-3 gap-6">
                <div className="glass rounded-2xl p-6">
                  <h3 className="font-semibold text-white mb-4">Accuracy</h3>
                  <AccuracyChart data={chartData} />
                </div>
                <div className="glass rounded-2xl p-6">
                  <h3 className="font-semibold text-white mb-4">Latency</h3>
                  <LatencyChart data={chartData} />
                </div>
                <div className="glass rounded-2xl p-6">
                  <h3 className="font-semibold text-white mb-4">Cost</h3>
                  <CostChart data={chartData} />
                </div>
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="logs">
          <div className="glass rounded-2xl p-6 font-mono text-sm space-y-2">
            {displayLogs.map((log, i) => (
              <div key={i} className="flex gap-4 py-1 border-b border-white/5 last:border-0">
                <span className="text-white/40 shrink-0">{formatDateTime(log.timestamp)}</span>
                <span
                  className={
                    log.level === "ERROR"
                      ? "text-red-400"
                      : log.level === "WARN"
                        ? "text-amber-400"
                        : "text-emerald-400"
                  }
                >
                  [{log.level}]
                </span>
                <span className="text-white/70">{log.message}</span>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
