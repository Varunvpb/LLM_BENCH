"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PageLoader } from "@/components/ui/loading";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { DataTable, TableRow, TableCell } from "@/components/dashboard/data-table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { useAuthStore } from "@/store/authStore";
import * as experimentService from "@/services/experimentService";
import type { Experiment } from "@/types";
import { formatDateTime } from "@/lib/utils";
import { FlaskConical, Plus, Eye, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function ExperimentsPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!user) return;
      const { data } = await experimentService.getExperiments(user.id);
      if (data) setExperiments(data);
      setLoading(false);
    }
    load();
  }, [user]);

  async function handleDelete(id: string) {
    const { error } = await experimentService.deleteExperiment(id);
    if (error) {
      toast.error(error);
      return;
    }
    setExperiments((prev) => prev.filter((e) => e.id !== id));
    toast.success("Experiment deleted");
  }

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Experiments</h1>
          <p className="text-white/50 mt-1">Manage and monitor your evaluation experiments</p>
        </div>
        <Link href="/dashboard/experiments/new">
          <Button><Plus className="h-4 w-4" />New Experiment</Button>
        </Link>
      </div>

      {experiments.length === 0 ? (
        <EmptyState
          icon={FlaskConical}
          title="No experiments yet"
          description="Create your first benchmark to compare LLM models."
          action={
            <Link href="/dashboard/experiments/new">
              <Button><Plus className="h-4 w-4" />Create Experiment</Button>
            </Link>
          }
        />
      ) : (
        <DataTable
          columns={[
            { key: "name", label: "Name" },
            { key: "status", label: "Status" },
            { key: "models", label: "Models" },
            { key: "dataset", label: "Dataset" },
            { key: "date", label: "Date" },
            { key: "actions", label: "Actions", className: "text-right" },
          ]}
        >
          {experiments.map((exp) => (
            <TableRow key={exp.id}>
              <TableCell>
                <div>
                  <span className="font-medium text-white">{exp.name}</span>
                  {exp.status === "Running" && (
                    <div className="mt-1 w-24 h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${exp.progress}%` }} />
                    </div>
                  )}
                </div>
              </TableCell>
              <TableCell><StatusBadge status={exp.status} /></TableCell>
              <TableCell className="max-w-[150px] truncate">{exp.modelNames.join(", ")}</TableCell>
              <TableCell>{exp.datasetName}</TableCell>
              <TableCell>{formatDateTime(exp.createdAt)}</TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-1">
                  <Button variant="ghost" size="sm" onClick={() => router.push(`/dashboard/experiments/${exp.id}`)}>
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(exp.id)}>
                    <Trash2 className="h-4 w-4 text-red-400" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </DataTable>
      )}
    </div>
  );
}
