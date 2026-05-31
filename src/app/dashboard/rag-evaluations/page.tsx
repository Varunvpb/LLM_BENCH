"use client";

import { useEffect, useState } from "react";
import { PageLoader } from "@/components/ui/loading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { DataTable, TableRow, TableCell } from "@/components/dashboard/data-table";
import { LoadingSpinner } from "@/components/ui/loading";
import * as ragService from "@/services/ragService";
import type { RagEvaluation } from "@/types";
import { formatDateTime, formatPercent } from "@/lib/utils";
import { FileSearch, Upload, Play } from "lucide-react";
import { toast } from "sonner";

export default function RagEvaluationsPage() {
  const [evaluations, setEvaluations] = useState<RagEvaluation[]>([]);
  const [documents, setDocuments] = useState<{ id: string; name: string; chunk_count: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [documentId, setDocumentId] = useState("");
  const [query, setQuery] = useState("");
  const [modelName, setModelName] = useState("GPT-4o");
  const [provider, setProvider] = useState<"OpenAI" | "Google">("OpenAI");
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  useEffect(() => {
    async function load() {
      const [evalRes, docRes] = await Promise.all([
        ragService.getRagEvaluations(),
        ragService.getRagDocuments(),
      ]);
      if (evalRes.data) setEvaluations(evalRes.data);
      if (docRes.data) {
        setDocuments(docRes.data);
        if (docRes.data[0]) setDocumentId(docRes.data[0].id);
      }
      setLoading(false);
    }
    load();
  }, []);

  async function handleUpload() {
    if (!uploadFile) return;
    setRunning(true);
    const { data, error } = await ragService.uploadRagDocument(uploadFile);
    setRunning(false);
    if (error) {
      toast.error(error);
      return;
    }
    toast.success("Document uploaded and indexed");
    const docRes = await ragService.getRagDocuments();
    if (docRes.data) {
      setDocuments(docRes.data);
      if (data?.documentId) setDocumentId(data.documentId);
    }
    setUploadFile(null);
  }

  async function handleEvaluate() {
    if (!documentId || !query) {
      toast.error("Select document and enter a query");
      return;
    }
    setRunning(true);
    const { data, error } = await ragService.runRagEvaluation(documentId, query, modelName, provider);
    setRunning(false);
    if (error) {
      toast.error(error);
      return;
    }
    toast.success(`RAG evaluation complete — overall ${((data?.scores.overall ?? 0) * 100).toFixed(0)}%`);
    const evalRes = await ragService.getRagEvaluations();
    if (evalRes.data) setEvaluations(evalRes.data);
  }

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          <FileSearch className="h-8 w-8 text-primary" /> RAG Evaluations
        </h1>
        <p className="text-white/50 mt-1">Upload documents, retrieve context, and evaluate RAG performance</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass rounded-2xl p-6 space-y-4">
          <h2 className="font-semibold text-white">Upload Document</h2>
          <Input type="file" accept=".pdf,.txt,.docx" onChange={(e) => setUploadFile(e.target.files?.[0] ?? null)} />
          <Button onClick={handleUpload} disabled={running || !uploadFile} className="w-full">
            {running ? <LoadingSpinner size="sm" /> : <><Upload className="h-4 w-4" /> Upload & Index</>}
          </Button>
          {documents.length > 0 && (
            <div className="text-sm text-white/50">
              {documents.length} document(s) indexed
            </div>
          )}
        </div>

        <div className="glass rounded-2xl p-6 space-y-4">
          <h2 className="font-semibold text-white">Run RAG Evaluation</h2>
          <div>
            <Label>Document</Label>
            <Select value={documentId} onValueChange={setDocumentId}>
              <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select document" /></SelectTrigger>
              <SelectContent>
                {documents.map((d) => (
                  <SelectItem key={d.id} value={d.id}>{d.name} ({d.chunk_count} chunks)</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Query</Label>
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="What is virtual memory?" className="mt-1.5" />
          </div>
          <div className="grid grid-cols-2 gap-4">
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
              <Label>Provider</Label>
              <Select value={provider} onValueChange={(v) => setProvider(v as "OpenAI" | "Google")}>
                <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="OpenAI">OpenAI</SelectItem>
                  <SelectItem value="Google">Google</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button onClick={handleEvaluate} disabled={running} className="w-full">
            {running ? <LoadingSpinner size="sm" /> : <><Play className="h-4 w-4" /> Evaluate</>}
          </Button>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-semibold text-white mb-4">Evaluation History</h2>
        {evaluations.length === 0 ? (
          <div className="glass rounded-2xl p-12 text-center text-white/50">No RAG evaluations yet</div>
        ) : (
          <DataTable
            columns={[
              { key: "doc", label: "Document" },
              { key: "query", label: "Query" },
              { key: "faithfulness", label: "Faithfulness" },
              { key: "precision", label: "Ctx Precision" },
              { key: "recall", label: "Ctx Recall" },
              { key: "hallucination", label: "Hallucination" },
              { key: "overall", label: "Overall" },
              { key: "date", label: "Date" },
            ]}
          >
            {evaluations.map((ev) => (
              <TableRow key={ev.id}>
                <TableCell>{ev.documentName}</TableCell>
                <TableCell className="max-w-[150px] truncate">{ev.query}</TableCell>
                <TableCell>{formatPercent(ev.faithfulness)}</TableCell>
                <TableCell>{formatPercent(ev.contextPrecision)}</TableCell>
                <TableCell>{formatPercent(ev.contextRecall)}</TableCell>
                <TableCell><Badge variant={ev.hallucinationScore < 0.3 ? "success" : "warning"}>{formatPercent(ev.hallucinationScore)}</Badge></TableCell>
                <TableCell><span className="gradient-text font-semibold">{formatPercent(ev.overallScore)}</span></TableCell>
                <TableCell>{formatDateTime(ev.createdAt)}</TableCell>
              </TableRow>
            ))}
          </DataTable>
        )}
      </div>
    </div>
  );
}
