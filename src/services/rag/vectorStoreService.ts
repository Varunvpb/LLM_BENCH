import "server-only";

/** Abstract vector store — swap Supabase pgvector / Pinecone / Weaviate */
export interface VectorStoreProvider {
  name: string;
  store(id: string, embedding: number[], metadata: Record<string, unknown>): Promise<void>;
  search(embedding: number[], topK: number): Promise<{ id: string; score: number; metadata: Record<string, unknown> }[]>;
}

export const VECTOR_STORE_TYPE = process.env.VECTOR_STORE_TYPE ?? "supabase";

export function getVectorStoreInfo() {
  return {
    type: VECTOR_STORE_TYPE,
    supported: ["supabase", "local", "pinecone", "weaviate"],
    active: VECTOR_STORE_TYPE,
  };
}
