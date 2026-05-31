import type { ProviderStatus, ServiceResult } from "@/types";

export async function getProviderStatus(): Promise<ServiceResult<ProviderStatus[]>> {
  try {
    const res = await fetch("/api/providers/status");
    if (!res.ok) {
      return { data: null, error: "Failed to fetch provider status" };
    }
    const json = await res.json();
    return { data: json.providers, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : "Failed to fetch provider status",
    };
  }
}
