// OWNER: Ronak. Stub: returns the mock until the letter generator lands.
import { NextResponse } from "next/server";
import mock from "@/mocks/letter.json";
import type { LetterResponse } from "@/lib/contract";

export async function POST() {
  return NextResponse.json(mock as LetterResponse);
}
