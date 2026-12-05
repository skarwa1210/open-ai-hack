# Agent rules for this repo

@AGENTS.md

**Read issue #1 (plan + coordination hub) before any work:**
`gh issue view 1 -R skarwa1210/open-ai-hack --comments`

## Rules

- **Shared context:** everything the team decides lives in issue #1 and its comments. Re-read the newest comments before each new chunk of work.
- **Ownership:** stay in your owner's folders (issue section 6). Every stub route says its owner at the top.
- **Contract:** `lib/contract.ts` is the single source of truth for request and response shapes. Don't change it, `mocks/` or `package.json` without first posting on issue #1.
- **Mocks:** code against `mocks/*.json` until the real route lands. A route's real output must match its mock's shape.
- **Git:**
  1. Branch `<name>/<thing>`.
  2. `npm run build` must pass before you push.
  3. `gh pr create --fill --body "Refs #1"`, then `gh pr merge --squash --delete-branch` right away.
  4. Post an update comment on issue #1 (issue section 8 format).
- **Secrets:** `OPENAI_API_KEY` goes only in `.env.local`. Never commit keys.
- **Demo first:** the demo must never break. Cache external API responses for the demo addresses, and handle empty and error states.
- **Wording:** always "city records show", never claims about a specific landlord. Never "safe" or legal advice; we give information plus official sources.
- **UI work:** read `DESIGN.md` first. The project skills `frontend-design` (direction) and `ui-ux-pro-max` (checks, lookups) are vendored in `.claude/skills/` and load automatically.
- **No em dashes** in user-facing text.
