"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { PageLoader } from "@/components/ui/loading";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable, TableRow, TableCell } from "@/components/dashboard/data-table";
import { DifficultyBadge } from "@/components/dashboard/status-badge";
import * as datasetService from "@/services/datasetService";
import type { Dataset, DatasetEntry } from "@/types";
import { formatDate } from "@/lib/utils";
import { ArrowLeft, Database, FileText } from "lucide-react";

export default function DatasetDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [dataset, setDataset] = useState<Dataset | null>(null);
  const [entries, setEntries] = useState<DatasetEntry[]>([]);
  const [stats, setStats] = useState<{ totalEntries: number; categories: Record<string, number>; difficulties: Record<string, number> } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [dsRes, entriesRes, statsRes] = await Promise.all([
        datasetService.getDatasetById(id),
        datasetService.getDatasetEntries(id),
        datasetService.getDatasetStats(id),
      ]);
      if (dsRes.data) setDataset(dsRes.data);
      if (entriesRes.data) setEntries(entriesRes.data);
      if (statsRes.data) setStats(statsRes.data);
      setLoading(false);
    }
    load();
  }, [id]);

  if (loading) return <PageLoader />;

  if (!dataset) {
    return (
      <EmptyState
        icon={Database}
        title="Dataset not found"
        description="The requested dataset could not be found."
        action={<Button onClick={() => router.push("/dashboard/datasets")}>Back to Datasets</Button>}
      />
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <Button variant="ghost" size="sm" onClick={() => router.back()} className="mb-4">
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">{dataset.name}</h1>
            <p className="text-white/50 mt-1">{dataset.description}</p>
          </div>
          <Badge variant="outline">{dataset.format.toUpperCase()}</Badge>
        </div>
      </div>

      {stats && (
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="glass rounded-2xl p-5">
            <p className="text-sm text-white/50">Total Entries</p>
            <p className="text-2xl font-bold text-white mt-1">{stats.totalEntries}</p>
          </div>
          <div className="glass rounded-2xl p-5">
            <p className="text-sm text-white/50">Categories</p>
            <p className="text-2xl font-bold text-white mt-1">{Object.keys(stats.categories).length}</p>
          </div>
          <div className="glass rounded-2xl p-5">
            <p className="text-sm text-white/50">Created</p>
            <p className="text-2xl font-bold text-white mt-1">{formatDate(dataset.createdAt)}</p>
          </div>
        </div>
      )}

      <div>
        <h2 className="text-xl font-semibold text-white mb-4">Dataset Preview</h2>
        {entries.length === 0 ? (
          <EmptyState icon={FileText} title="No entries" description="This dataset has no entries yet." />
        ) : (
          <DataTable
            columns={[
              { key: "question", label: "Question" },
              { key: "answer", label: "Expected Answer" },
              { key: "category", label: "Category" },
              { key: "difficulty", label: "Difficulty" },
            ]}
          >
            {entries.map((entry) => (
              <TableRow key={entry.id}>
                <TableCell className="max-w-xs truncate">{entry.question}</TableCell>
                <TableCell className="max-w-xs truncate">{entry.expectedAnswer}</TableCell>
                <TableCell><Badge variant="outline">{entry.category}</Badge></TableCell>
                <TableCell><DifficultyBadge difficulty={entry.difficulty} /></TableCell>
              </TableRow>
            ))}
          </DataTable>
        )}
      </div>
    </div>
  );
}
