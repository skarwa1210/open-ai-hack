import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import type { Category, TenantReport } from "@/lib/contract";

// Vercel's filesystem is read-only apart from the temp directory.
const DIR = process.env.VERCEL ? tmpdir() : path.join(process.cwd(), ".data");
const FILE = path.join(DIR, "reports.json");

async function readAll(): Promise<TenantReport[]> {
  try {
    return JSON.parse(await readFile(FILE, "utf8")) as TenantReport[];
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw err;
  }
}

/** Reports for one building, newest first. */
export async function listReports(bbl: string): Promise<TenantReport[]> {
  const all = await readAll();
  return all
    .filter((r) => r.bbl === bbl)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

// Writes are queued so two simultaneous saves cannot overwrite each other.
let queue: Promise<unknown> = Promise.resolve();

export function addReport(input: {
  bbl: string;
  categories: Category[];
  note?: string;
}): Promise<TenantReport> {
  const result = queue.then(async () => {
    const report: TenantReport = {
      id: randomUUID(),
      created_at: new Date().toISOString(),
      ...input,
    };
    const all = await readAll();
    all.push(report);
    await mkdir(DIR, { recursive: true });
    await writeFile(`${FILE}.tmp`, JSON.stringify(all, null, 2));
    await rename(`${FILE}.tmp`, FILE);
    return report;
  });
  queue = result.catch(() => {});
  return result;
}
