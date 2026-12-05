// Run with node --test on Node 22.18+.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import { extname, join } from "node:path";
import { after, test } from "node:test";

const repoRoot = new URL("../../../", import.meta.url);

// Node strips TypeScript types. Resolve the imports that Next.js normally handles.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      specifier = new URL(`${specifier.slice(2)}.ts`, repoRoot).href;
    } else if (specifier === "next/server") {
      specifier = "next/server.js";
    } else if (context.parentURL?.endsWith(".ts") && specifier.startsWith(".") && !extname(specifier)) {
      specifier += ".ts";
    }
    const resolved = nextResolve(specifier, context);
    return resolved.url.endsWith(".ts") ? { ...resolved, format: "module-typescript" } : resolved;
  },
});

const reportsDirectory = await mkdtemp(join(tmpdir(), "building-history-test-"));
after(() => rm(reportsDirectory, { force: true, recursive: true }));

// The store chooses its file at import time. Keep all test writes in a fresh directory.
const originalDirectory = process.cwd();
const vercel = process.env.VERCEL;
process.chdir(reportsDirectory);
delete process.env.VERCEL;
const [buildingRoute, reportsRoute, { buildHistory }, { getCityRecords }] = await Promise.all([
  import("./route.ts"),
  import("../reports/route.ts"),
  import("@/lib/data/building"),
  import("@/lib/data/nyc"),
]).finally(() => {
  process.chdir(originalDirectory);
  if (vercel !== undefined) process.env.VERCEL = vercel;
});

const building = {
  bbl: "3053570005",
  bin: "3125448",
  address: "260 Ocean Parkway, Brooklyn, NY, USA",
  borough: "Brooklyn",
  lat: 40.64,
  lon: -73.97,
};
const geosearch = {
  features: [{
    geometry: { coordinates: [building.lon, building.lat] },
    properties: {
      label: building.address,
      borough: building.borough,
      housenumber: "260",
      street: "Ocean Parkway",
      postalcode: "11218",
      addendum: { pad: { bbl: building.bbl, bin: building.bin } },
    },
  }],
};

function lookup(address) {
  const url = new URL("http://localhost/api/building");
  if (address !== undefined) url.searchParams.set("address", address);
  return buildingRoute.GET(new Request(url, { headers: { "Cache-Control": "no-cache" } }));
}

function saveReport(bbl, categories, note) {
  return reportsRoute.POST(new Request("http://localhost/api/reports", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ bbl, categories, note }),
  }));
}

test("empty and oversized addresses return 400 without fetching city data", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", () => assert.fail("Unexpected city request"));

  for (const address of [undefined, "  ", "1 ".repeat(101)]) {
    const response = await lookup(address);
    assert.equal(response.status, 400);
    assert.equal(typeof (await response.json()).error, "string");
  }
  assert.equal(fetch.mock.callCount(), 0);
});

test("geocoder fallback results must match the street, number, borough and ZIP", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json(geosearch));

  for (const address of [
    "260 Different Parkway, Brooklyn",
    "261 Ocean Parkway, Brooklyn",
    "260 Ocean Parkway, Queens",
    "260 Ocean Parkway, Brooklyn, NY 11219",
  ]) {
    assert.equal((await lookup(address)).status, 404, address);
  }

  const requests = fetch.mock.calls.map(({ arguments: [url] }) => url.hostname);
  assert.deepEqual(requests, Array(4).fill("geosearch.planninglabs.nyc"));
});

test("building history includes a new report immediately, even with cached city records", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async (url) => {
    if (url.hostname === "geosearch.planninglabs.nyc") return Response.json(geosearch);
    if (url.pathname.endsWith("/erm2-nwe9.json")) {
      return Response.json([{ unique_key: "1", created_date: "2025-01-03", complaint_type: "WATER LEAK" }]);
    }
    assert.ok(url.pathname.endsWith("/wvxf-dwi5.json"));
    return Response.json([{
      violationid: "11",
      inspectiondate: "2025-01-04",
      novdescription: "Abate visible mold.",
      violationstatus: "Open",
      class: "B",
    }]);
  });

  const address = " 260  Ocean Pkwy, Brooklyn, NY 11218 ";
  const initial = await lookup(address);
  assert.equal(initial.status, 200);
  assert.equal(initial.headers.get("Cache-Control"), "no-store");
  const before = await initial.json();
  assert.deepEqual(before.building, building);
  assert.deepEqual(before.timeline.map(({ source }) => source), ["hpd", "311"]);

  const note = "Observed water coming through the ceiling.";
  const report = await saveReport(building.bbl, ["mold_leak", "mold_leak"], note);
  assert.equal(report.status, 201);
  assert.equal(typeof (await report.json()).id, "string");
  assert.equal((await saveReport("2028230046", ["pests"], "Another building")).status, 201);

  const refreshed = await lookup(address);
  assert.equal(refreshed.status, 200);
  const after = await refreshed.json();
  const mold = after.categories.find(({ category }) => category === "mold_leak");
  assert.deepEqual(mold.city, before.categories.find(({ category }) => category === "mold_leak").city);
  assert.equal(mold.tenant_reports.count, 1);
  assert.deepEqual(
    after.timeline.filter(({ source }) => source === "tenant").map(({ category, text }) => ({ category, text })),
    [{ category: "mold_leak", text: note }],
  );
  assert.equal(fetch.mock.callCount(), 3);
});

test("an upstream outage on a cold lookup returns 503 instead of empty history", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 503 }));
  t.mock.method(console, "error", () => {});

  const response = await lookup("777 Broadway, Brooklyn");
  assert.equal(response.status, 503);
  assert.equal(typeof (await response.json()).error, "string");
  assert.equal(fetch.mock.callCount(), 2);
});

test("a matched building with no reports or city records returns empty history", async (t) => {
  const bbl = "3053570006";
  const feature = {
    ...geosearch.features[0],
    properties: {
      ...geosearch.features[0].properties,
      label: "262 Ocean Parkway, Brooklyn, NY, USA",
      housenumber: "262",
      addendum: { pad: { bbl } },
    },
  };
  t.mock.method(globalThis, "fetch", async (url) =>
    Response.json(url.hostname === "geosearch.planninglabs.nyc" ? { features: [feature] } : []),
  );

  const response = await lookup("262 Ocean Parkway, Brooklyn");
  assert.equal(response.status, 200);
  const history = await response.json();
  assert.equal(history.building.bbl, bbl);
  assert.deepEqual(history.timeline, []);
  assert.equal(history.categories.length, 8);
  assert.ok(history.categories.every(({ city, tenant_reports }) =>
    city.complaints_2y === 0 && city.open_violations === 0 && tenant_reports.count === 0,
  ));
});

test("city counts use the NYC two-year cutoff and distinguish lead hazards and closed violations", () => {
  const history = buildHistory(building, {
    complaints: [
      { unique_key: "1", created_date: "2024-12-04", complaint_type: "HEAT/HOT WATER" },
      { unique_key: "2", created_date: "2024-12-05", complaint_type: "Heat/Hot Water" },
      { unique_key: "3", created_date: "2026-12-04", complaint_type: "HEAT/HOT WATER" },
      { unique_key: "4", created_date: "2026-12-04", complaint_type: "Paint/Plaster" },
      { unique_key: "5", created_date: "2026-12-04", complaint_type: "Unsanitary Condition", descriptor: "Pests" },
    ],
    violations: [
      { violationid: "1", novissueddate: "2020-01-01", novdescription: "Repair boiler", violationstatus: "Open" },
      { violationid: "2", inspectiondate: "2026-12-04", novdescription: "Repair boiler", violationstatus: "Close" },
      { violationid: "3", inspectiondate: "2026-12-04", novdescription: "Abate lead paint", violationstatus: "Open" },
    ],
  }, [{
    bbl: building.bbl,
    categories: ["heat_hot_water"],
    created_at: "2026-12-05T02:00:00.000Z",
  }], new Date("2026-12-05T15:00:00.000Z"));

  const categories = new Map(history.categories.map((summary) => [summary.category, summary]));
  assert.deepEqual(categories.get("heat_hot_water"), {
    category: "heat_hot_water",
    city: { complaints_2y: 2, open_violations: 1, last_date: "2026-12-04" },
    tenant_reports: { count: 1, last_date: "2026-12-04" },
  });
  assert.equal(categories.get("lead_paint").city.complaints_2y, 0);
  assert.equal(categories.get("lead_paint").city.open_violations, 1);
  assert.equal(categories.get("other").city.complaints_2y, 1);
  assert.equal(categories.get("pests").city.complaints_2y, 1);
  assert.equal(history.timeline[0].source, "tenant");
  assert.equal(history.timeline.at(-1).date, "2020-01-01");
});

test("a leap-day lookup includes February 28 at the two-year boundary", () => {
  const history = buildHistory(building, {
    complaints: [{
      unique_key: "1",
      created_date: "2022-02-28",
      complaint_type: "Heat/Hot Water",
    }],
    violations: [],
  }, [], new Date("2024-02-29T15:00:00.000Z"));
  assert.equal(history.categories.find(({ category }) => category === "heat_hot_water")?.city.complaints_2y, 1);
});

test("city queries page through 311 and HPD records and match older HPD rows by borough, block and lot", async (t) => {
  const queries = { "311": [], hpd: [] };
  const pageSize = 250;
  t.mock.method(globalThis, "fetch", async (url) => {
    const isComplaint = url.pathname.endsWith("/erm2-nwe9.json");
    const id = isComplaint ? "unique_key" : "violationid";
    const where = url.searchParams.get("$where");
    const sourceQueries = queries[isComplaint ? "311" : "hpd"];
    sourceQueries.push(where);

    if (!where.includes(`${id} >`)) {
      return Response.json(Array.from({ length: pageSize }, (_, index) => ({ [id]: String(1000 + index) })));
    }
    if (!isComplaint && sourceQueries.length === 2) return new Response(null, { status: 503 });
    return Response.json([{ [id]: "1250" }]);
  });

  const records = await getCityRecords("2028230046");
  assert.equal(records.complaints.length, 251);
  assert.equal(records.violations.length, 251);
  assert.match(queries["311"][0], /agency = 'HPD' AND bbl = '2028230046'/);
  assert.match(queries["311"][1], /unique_key > '1249'$/);
  assert.match(queries.hpd[0], /\(bbl IS NULL OR bbl = ''\) AND boroid = 2 AND block = 2823 AND lot = 46/);
  assert.match(queries.hpd[1], /violationid > 1249$/);
  assert.equal(queries.hpd[2], queries.hpd[1]);
});

test("the cache shares a lookup, serves stale data during an outage, and expires it", async (t) => {
  let now = Date.parse("2026-12-05T15:00:00Z");
  let serviceAvailable = true;
  t.mock.method(Date, "now", () => now);
  const fetch = t.mock.method(globalThis, "fetch", async (url) =>
    serviceAvailable || url.pathname.endsWith("/erm2-nwe9.json")
      ? Response.json([])
      : new Response(null, { status: 503 }),
  );

  const bbl = "4098030024";
  const [initial, concurrent] = await Promise.all([getCityRecords(bbl), getCityRecords(bbl)]);
  assert.strictEqual(initial, concurrent);
  assert.equal(fetch.mock.callCount(), 2);

  serviceAvailable = false;
  now += 16 * 60 * 1000;
  assert.strictEqual(await getCityRecords(bbl), initial);
  assert.ok(fetch.mock.callCount() > 2);
  now += 24 * 60 * 60 * 1000;
  await assert.rejects(getCityRecords(bbl), /returned HTTP 503/);
});
