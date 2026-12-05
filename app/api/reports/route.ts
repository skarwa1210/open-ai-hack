// OWNER: Swastik. Stub: accepts a report and returns a fake id until the store lands.
import { NextResponse } from "next/server";
import type { ReportResponse } from "@/lib/contract";

export async function POST() {
  return NextResponse.json({ id: `mock-${Date.now()}` } satisfies ReportResponse);
}
