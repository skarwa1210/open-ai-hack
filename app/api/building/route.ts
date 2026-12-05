import { NextResponse } from "next/server";
import type { ApiError, BuildingResponse } from "@/lib/contract";
import { buildHistory } from "@/lib/data/building";
import { findBuilding, getCityRecords } from "@/lib/data/nyc";
import { listReports } from "../reports/store";

export async function GET(request: Request) {
  const address = new URL(request.url).searchParams.get("address")
    ?.trim()
    .replace(/\s+/g, " ")
    .replace(/[–—]/g, "-");

  if (!address || address.length > 200) {
    return NextResponse.json<ApiError>({ error: "Enter a valid NYC street address." }, { status: 400 });
  }

  try {
    const building = await findBuilding(address);
    if (!building) {
      return NextResponse.json<ApiError>({ error: "No NYC building found for that address." }, { status: 404 });
    }

    const [cityRecords, reports] = await Promise.all([
      getCityRecords(building.bbl),
      listReports(building.bbl),
    ]);
    return NextResponse.json<BuildingResponse>(buildHistory(building, cityRecords, reports), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Building history unavailable", error);
    return NextResponse.json<ApiError>({ error: "Building history is temporarily unavailable." }, { status: 503 });
  }
}
