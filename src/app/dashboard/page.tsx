"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { StatCard } from "@/components/dashboard/stat-card";
import { DataTable, TableRow, TableCell } from "@/components/dashboard/data-table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { PageLoader } from "@/components/ui/loading";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/authStore";
import * as evaluationService from "@/services/evaluationService";
import * as experimentService from "@/services/experimentService";
import * as reportService from "@/services/reportService";
import type { DashboardStats, Experiment, ActivityLog, DashboardRecommendations } from "@/types";
import { formatDateTime } from "@/lib/utils";
import {
  FlaskConical,
  BarChart3,
  Cpu,
  Activity,
  Eye,
  Plus,
  Sparkles,
  IndianRupee,
  Target,
} from "lucide-react";

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [recommendations, setRecommendations] = useState<DashboardRecommendations | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!user) return;
      const [statsRes, expRes, recRes] = await Promise.all([
        evaluationService.getDashboardStats(user.id),
        experimentService.getRecentExperiments(5),
        reportService.getRecommendations(),
      ]);
      if (statsRes.data) setStats(statsRes.data);
      if (expRes.data) setExperiments(expRes.data);
      if (recRes.data) setRecommendations(recRes.data);
      setLoading(false);
    }
    load();
  }, [user]);

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-white/50 mt-1">Welcome back, {user?.name}</p>
        </div>
        <Link href="/dashboard/experiments/new">
          <Button>
            <Plus className="h-4 w-4" />
            New Experiment
          </Button>
        </Link>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Experiments" value={stats?.totalExperiments ?? 0} icon={FlaskConical} />
        <StatCard title="Total Evaluations" value={stats?.totalEvaluations ?? 0} icon={BarChart3} />
        <StatCard title="Models Compared" value={stats?.modelsCompared ?? 0} icon={Cpu} />
        <StatCard title="Recent Activity" value={stats?.recentActivity.length ?? 0} icon={Activity} />
      </div>

      {recommendations && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {recommendations.recommendedModel && (
            <StatCard title="Recommended Model" value={recommendations.recommendedModel.modelName} icon={Sparkles} trend={recommendations.recommendedModel.category} />
          )}
          {recommendations.highestAccuracy && (
            <StatCard title="Highest Accuracy" value={recommendations.highestAccuracy.modelName} icon={Target} />
          )}
          {recommendations.mostCostEfficient && (
            <StatCard title="Most Cost Efficient" value={recommendations.mostCostEfficient.modelName} icon={IndianRupee} />
          )}
          {recommendations.bestRagPerformer && (
            <StatCard title="Best RAG Performer" value={recommendations.bestRagPerformer.modelName} icon={Cpu} />
          )}
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-white">Recent Experiments</h2>
          <Link href="/dashboard/experiments">
            <Button variant="ghost" size="sm">View all</Button>
          </Link>
        </div>
        <DataTable
          columns={[
            { key: "name", label: "Name" },
            { key: "status", label: "Status" },
            { key: "models", label: "Models" },
            { key: "date", label: "Date" },
            { key: "actions", label: "Actions", className: "text-right" },
          ]}
        >
          {experiments.map((exp) => (
            <TableRow key={exp.id}>
              <TableCell>
                <span className="font-medium text-white">{exp.name}</span>
              </TableCell>
              <TableCell><StatusBadge status={exp.status} /></TableCell>
              <TableCell>
                <span className="text-white/60">{exp.modelNames.join(", ")}</span>
              </TableCell>
              <TableCell>{formatDateTime(exp.createdAt)}</TableCell>
              <TableCell className="text-right">
                <Link href={`/dashboard/experiments/${exp.id}`}>
                  <Button variant="ghost" size="sm">
                    <Eye className="h-4 w-4" />
                  </Button>
                </Link>
              </TableCell>
            </TableRow>
          ))}
        </DataTable>
      </div>

      {stats?.recentActivity && stats.recentActivity.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold text-white mb-4">Recent Activity</h2>
          <div className="glass rounded-2xl divide-y divide-white/5">
            {stats.recentActivity.map((activity: ActivityLog) => (
              <div key={activity.id} className="flex items-center justify-between px-6 py-4">
                <div>
                  <p className="text-sm text-white">
                    <span className="capitalize text-primary">{activity.action}</span>{" "}
                    {activity.entityType}: {activity.entityName}
                  </p>
                  <p className="text-xs text-white/40 mt-0.5">{formatDateTime(activity.timestamp)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
