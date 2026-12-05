import { CATEGORIES, type Category } from "@/lib/contract";
import { addReport, listReports } from "./store";

// A BBL is 10 digits: borough (1-5), block (5), lot (4).
const BBL = /^[1-5]\d{9}$/;

const bad = (error: string) => Response.json({ error }, { status: 400 });

export async function GET(request: Request) {
  const bbl = new URL(request.url).searchParams.get("bbl") ?? "";
  if (!BBL.test(bbl)) return bad("bbl must be a 10-digit NYC BBL");
  return Response.json({ reports: await listReports(bbl) });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return bad("expected a JSON body");

  const { bbl, categories, note } = body as Record<string, unknown>;
  if (typeof bbl !== "string" || !BBL.test(bbl)) {
    return bad("bbl must be a 10-digit NYC BBL");
  }
  if (
    !Array.isArray(categories) ||
    categories.length === 0 ||
    !categories.every((c) => (CATEGORIES as readonly string[]).includes(c as string))
  ) {
    return bad("categories must be a non-empty list of known categories");
  }
  if (note !== undefined && (typeof note !== "string" || note.length > 500)) {
    return bad("note must be text of at most 500 characters");
  }

  const report = await addReport({
    bbl,
    categories: [...new Set(categories as Category[])],
    note: typeof note === "string" && note.trim() ? note.trim() : undefined,
  });
  return Response.json({ id: report.id }, { status: 201 });
}
