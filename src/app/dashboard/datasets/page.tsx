"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { PageLoader } from "@/components/ui/loading";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LoadingSpinner } from "@/components/ui/loading";
import { useAuthStore } from "@/store/authStore";
import * as datasetService from "@/services/datasetService";
import type { Dataset, DatasetFormat } from "@/types";
import { formatDate } from "@/lib/utils";
import { Database, Plus, Eye, Trash2, Sparkles } from "lucide-react";
import { toast } from "sonner";

export default function DatasetsPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [format, setFormat] = useState<DatasetFormat>("manual");

  useEffect(() => {
    async function load() {
      if (!user) return;
      const { data } = await datasetService.getDatasets(user.id);
      if (data) setDatasets(data);
      setLoading(false);
    }
    load();
  }, [user]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !name) return;
    setCreating(true);
    const { data, error } = await datasetService.createDataset(user.id, { name, description, format });
    setCreating(false);
    if (error) {
      toast.error(error);
      return;
    }
    if (data) {
      setDatasets((prev) => [data, ...prev]);
      toast.success("Dataset created");
      setShowCreate(false);
      setName("");
      setDescription("");
    }
  }

  async function handleDelete(id: string) {
    const { error } = await datasetService.deleteDataset(id);
    if (error) {
      toast.error(error);
      return;
    }
    setDatasets((prev) => prev.filter((d) => d.id !== id));
    toast.success("Dataset deleted");
  }

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Datasets</h1>
          <p className="text-white/50 mt-1">Create and manage evaluation datasets</p>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/datasets/generate">
            <Button variant="secondary"><Sparkles className="h-4 w-4" />AI Generator</Button>
          </Link>
          <Button onClick={() => setShowCreate(true)}>
            <Plus className="h-4 w-4" />
            Create Dataset
          </Button>
        </div>
      </div>

      {datasets.length === 0 ? (
        <EmptyState
          icon={Database}
          title="No datasets found"
          description="Create your first benchmark dataset to start evaluating models."
          action={<Button onClick={() => setShowCreate(true)}><Plus className="h-4 w-4" />Create Dataset</Button>}
        />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {datasets.map((dataset) => (
            <div key={dataset.id} className="glass rounded-2xl p-6 hover:bg-white/6 transition-all group">
              <div className="flex items-start justify-between mb-3">
                <Badge variant="outline">{dataset.format.toUpperCase()}</Badge>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button variant="ghost" size="icon" onClick={() => router.push(`/dashboard/datasets/${dataset.id}`)}>
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(dataset.id)}>
                    <Trash2 className="h-4 w-4 text-red-400" />
                  </Button>
                </div>
              </div>
              <h3 className="text-lg font-semibold text-white mb-1">{dataset.name}</h3>
              <p className="text-sm text-white/50 mb-4 line-clamp-2">{dataset.description}</p>
              <div className="flex items-center justify-between text-xs text-white/40 pt-4 border-t border-white/5">
                <span>{dataset.entryCount} entries</span>
                <span>{formatDate(dataset.createdAt)}</span>
              </div>
              <div className="flex flex-wrap gap-1 mt-3">
                {dataset.categories.slice(0, 3).map((cat) => (
                  <Badge key={cat} variant="outline" className="text-xs">{cat}</Badge>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Dataset</DialogTitle>
            <DialogDescription>Add a new evaluation dataset</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <Label>Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="My Benchmark" className="mt-1.5" required />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Dataset description..." className="mt-1.5" />
            </div>
            <div>
              <Label>Format</Label>
              <Select value={format} onValueChange={(v) => setFormat(v as DatasetFormat)}>
                <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="csv">CSV</SelectItem>
                  <SelectItem value="json">JSON</SelectItem>
                  <SelectItem value="manual">Manual Entry</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" className="w-full" disabled={creating}>
              {creating ? <LoadingSpinner size="sm" /> : "Create Dataset"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
