// OWNER: Ronak. Stub: returns the mock until the real vision call lands.
import { NextResponse } from "next/server";
import mock from "@/mocks/analyze.json";
import type { AnalyzeResponse } from "@/lib/contract";

export async function POST() {
  return NextResponse.json(mock as AnalyzeResponse);
}
