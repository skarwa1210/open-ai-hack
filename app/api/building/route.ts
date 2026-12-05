// OWNER: Daanvir. Stub: returns the mock until the real data pipeline lands.
import { NextResponse } from "next/server";
import mock from "@/mocks/building.json";
import type { BuildingResponse } from "@/lib/contract";

export async function GET() {
  return NextResponse.json(mock as BuildingResponse);
}
