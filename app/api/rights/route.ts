// OWNER: Ronak. Stub: returns the mock until rights.json lookup lands.
import { NextResponse } from "next/server";
import mock from "@/mocks/rights.json";
import type { RightsResponse } from "@/lib/contract";

export async function POST() {
  return NextResponse.json(mock as RightsResponse);
}
