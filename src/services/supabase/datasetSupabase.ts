import type { Dataset, DatasetEntry, ServiceResult } from "@/types";
import { createClient } from "@/lib/supabase/client";

function mapDataset(row: {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  format: string;
  entry_count: number;
  categories: string[];
  created_at: string;
  updated_at: string;
}): Dataset {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    description: row.description ?? "",
    format: row.format as Dataset["format"],
    entryCount: row.entry_count,
    categories: row.categories ?? [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapEntry(row: {
  id: string;
  dataset_id: string;
  question: string;
  expected_answer: string;
  category: string;
  difficulty: string;
}): DatasetEntry {
  return {
    id: row.id,
    datasetId: row.dataset_id,
    question: row.question,
    expectedAnswer: row.expected_answer,
    category: row.category,
    difficulty: row.difficulty as DatasetEntry["difficulty"],
  };
}

export async function supabaseGetDatasets(userId: string): Promise<ServiceResult<Dataset[]>> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("datasets")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) return { data: null, error: error.message };
  return { data: (data ?? []).map(mapDataset), error: null };
}

export async function supabaseGetAllDatasets(): Promise<ServiceResult<Dataset[]>> {
  const supabase = createClient();
  const { data, error } = await supabase.from("datasets").select("*").order("created_at", { ascending: false });
  if (error) return { data: null, error: error.message };
  return { data: (data ?? []).map(mapDataset), error: null };
}

export async function supabaseGetDatasetById(id: string): Promise<ServiceResult<Dataset>> {
  const supabase = createClient();
  const { data, error } = await supabase.from("datasets").select("*").eq("id", id).single();
  if (error || !data) return { data: null, error: error?.message ?? "Dataset not found" };
  return { data: mapDataset(data), error: null };
}

export async function supabaseGetDatasetEntries(datasetId: string): Promise<ServiceResult<DatasetEntry[]>> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("dataset_entries")
    .select("*")
    .eq("dataset_id", datasetId);
  if (error) return { data: null, error: error.message };
  return { data: (data ?? []).map(mapEntry), error: null };
}

export async function supabaseCreateDataset(
  userId: string,
  data: Omit<Dataset, "id" | "userId" | "createdAt" | "updatedAt" | "entryCount" | "categories">,
  entries?: Omit<DatasetEntry, "id" | "datasetId">[]
): Promise<ServiceResult<Dataset>> {
  const supabase = createClient();
  const categories = [...new Set((entries ?? []).map((e) => e.category))];

  const { data: dataset, error } = await supabase
    .from("datasets")
    .insert({
      user_id: userId,
      name: data.name,
      description: data.description,
      format: data.format,
      entry_count: entries?.length ?? 0,
      categories,
    })
    .select()
    .single();

  if (error || !dataset) return { data: null, error: error?.message ?? "Create failed" };

  if (entries && entries.length > 0) {
    await supabase.from("dataset_entries").insert(
      entries.map((e) => ({
        dataset_id: dataset.id,
        question: e.question,
        expected_answer: e.expectedAnswer,
        category: e.category,
        difficulty: e.difficulty,
      }))
    );
  }

  return { data: mapDataset(dataset), error: null };
}

export async function supabaseUpdateDataset(
  id: string,
  updates: Partial<Pick<Dataset, "name" | "description">>
): Promise<ServiceResult<Dataset>> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("datasets")
    .update({ name: updates.name, description: updates.description })
    .eq("id", id)
    .select()
    .single();
  if (error || !data) return { data: null, error: error?.message ?? "Update failed" };
  return { data: mapDataset(data), error: null };
}

export async function supabaseDeleteDataset(id: string): Promise<ServiceResult<boolean>> {
  const supabase = createClient();
  const { error } = await supabase.from("datasets").delete().eq("id", id);
  if (error) return { data: null, error: error.message };
  return { data: true, error: null };
}

export async function supabaseGetDatasetStats(datasetId: string): Promise<
  ServiceResult<{ totalEntries: number; categories: Record<string, number>; difficulties: Record<string, number> }>
> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("dataset_entries")
    .select("category, difficulty")
    .eq("dataset_id", datasetId);
  if (error) return { data: null, error: error.message };

  const categories: Record<string, number> = {};
  const difficulties: Record<string, number> = {};
  (data ?? []).forEach((e) => {
    categories[e.category] = (categories[e.category] ?? 0) + 1;
    difficulties[e.difficulty] = (difficulties[e.difficulty] ?? 0) + 1;
  });

  return {
    data: { totalEntries: data?.length ?? 0, categories, difficulties },
    error: null,
  };
}
