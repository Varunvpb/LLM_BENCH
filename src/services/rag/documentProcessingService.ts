import "server-only";

import OpenAI from "openai";
import { getOpenAIApiKey, isOpenAIConfigured } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";

const CHUNK_SIZE = 1000;
const CHUNK_OVERLAP = 200;
const EMBEDDING_DIM = 1536;

export function chunkText(text: string): string[] {
  const chunks: string[] = [];
  let start = 0;
  while (start < text.length) {
    const end = Math.min(start + CHUNK_SIZE, text.length);
    chunks.push(text.slice(start, end).trim());
    start += CHUNK_SIZE - CHUNK_OVERLAP;
  }
  return chunks.filter(Boolean);
}

export async function generateEmbedding(text: string): Promise<number[]> {
  if (!isOpenAIConfigured()) {
    return simpleHashEmbedding(text);
  }
  const client = new OpenAI({ apiKey: getOpenAIApiKey() });
  const res = await client.embeddings.create({
    model: "text-embedding-3-small",
    input: text.slice(0, 8000),
  });
  return res.data[0]?.embedding ?? simpleHashEmbedding(text);
}

function simpleHashEmbedding(text: string): number[] {
  const vec = new Array(EMBEDDING_DIM).fill(0);
  for (let i = 0; i < text.length; i++) {
    vec[i % EMBEDDING_DIM] += text.charCodeAt(i) / 255;
  }
  const norm = Math.sqrt(vec.reduce((s, v) => s + v * v, 0)) || 1;
  return vec.map((v) => v / norm);
}

export async function storeDocumentWithChunks(
  userId: string,
  name: string,
  fileType: "pdf" | "txt" | "docx",
  content: string
): Promise<string> {
  const supabase = await createClient();
  const { data: doc, error } = await supabase
    .from("rag_documents")
    .insert({ user_id: userId, name, file_type: fileType, content, chunk_count: 0 })
    .select("id")
    .single();

  if (error || !doc) throw new Error(error?.message ?? "Failed to store document");

  const chunks = chunkText(content);
  for (let i = 0; i < chunks.length; i++) {
    const embedding = await generateEmbedding(chunks[i]);
    const vectorStr = `[${embedding.join(",")}]`;
    await supabase.from("rag_chunks").insert({
      document_id: doc.id,
      content: chunks[i],
      chunk_index: i,
      embedding: vectorStr,
    });
  }

  await supabase.from("rag_documents").update({ chunk_count: chunks.length }).eq("id", doc.id);
  return doc.id;
}

export async function retrieveChunks(
  documentId: string,
  query: string,
  topK = 5
): Promise<string[]> {
  const supabase = await createClient();
  const queryEmbedding = await generateEmbedding(query);

  const { data: chunks } = await supabase
    .from("rag_chunks")
    .select("content, embedding")
    .eq("document_id", documentId);

  if (!chunks?.length) return [];

  const scored = chunks.map((c: { content: string; embedding: string | number[] }) => {
    const emb = typeof c.embedding === "string" ? JSON.parse(c.embedding) : c.embedding;
    const sim = cosineSimilarity(queryEmbedding, emb as number[]);
    return { content: c.content, sim };
  });

  return scored.sort((a, b) => b.sim - a.sim).slice(0, topK).map((s) => s.content);
}

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) || 1);
}
