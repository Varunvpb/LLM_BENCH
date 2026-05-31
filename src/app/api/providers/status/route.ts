import { NextResponse } from "next/server";
import { getProviderStatus } from "@/services/evaluation/providerStatus";

export async function GET() {
  const status = getProviderStatus();
  return NextResponse.json({ providers: status });
}
