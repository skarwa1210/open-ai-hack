# LemonAid

**When life gives you lemons, file a complaint.**

Housing rights for NYC newcomers.

Snap a photo of a problem in your apartment, learn your rights in your language, and send your landlord a letter. Before renting, look up any building's history from city records and past tenants' reports.

**Plan, team split and live updates:** [issue #1](https://github.com/skarwa1210/open-ai-hack/issues/1)

## Run

```bash
npm install
cp .env.example .env.local   # add OPENAI_API_KEY
npm run dev                  # http://localhost:3000
```

## Layout

| Path | What | Owner |
|---|---|---|
| `lib/contract.ts` | Shared request and response types | Swastik (shared, change via issue #1) |
| `mocks/` | Mock responses matching the contract | Swastik |
| `app/api/building` | Building history from NYC Open Data | Daanvir |
| `app/api/analyze-photo`, `app/api/rights`, `app/api/letter`, `data/rights.json` | AI layer | Ronak |
| `app/(pages)`, `components/`, `app/api/reports` | Screens, map, reports store | Swastik |
