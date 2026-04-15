# qa-harness-template

A batteries-included Playwright QA harness for any SPA + REST backend. Fork,
fill in one config file, and you get:

- **Visual regression** via triple baseline (PNG + masked HTML + API requests) with a `pixelmatch`-based comparator, HTML diff report, and a baseline validator that injects 15 synthetic defects to prove the comparator still catches drift.
- **UI ⇄ API gap coverage** — every UI test records `page.on('request')`, then a generator diffs the captured calls against a filtered OpenAPI schema to show which endpoints are hit vs not.
- **Coverage timeline** — one row appended per main-branch CI run into `docs/qa/snapshots/coverage-timeline.csv`, auto-rendered as a markdown sparkline.
- **Discovery walker** (`_explore.spec.ts`) — DFS clicks every reachable button / tab / menu under a budget, dumps per-click API calls into `data/ui-explore/click-to-api.jsonl`.
- **Validator matrix** (GitHub Actions) — 15 synthetic defects in parallel, each proving the baseline still catches regressions overnight.
- **qa-coverage-loop skill** — reusable Claude Code skill that composes all of the above into a single "find gaps → write spec → verify → document" loop.
- **CI** — two ready-to-use workflows: `qa.yml` (main captures baseline, branches compare) and `validate-baseline-matrix.yml` (parallel defect sweep).

## Quick start

```bash
gh repo create my-qa --template MaciekBrzeski/qa-harness-template --public
cd my-qa

# 1. fill in your app details
$EDITOR qa-harness.config.ts

# 2. generate a filtered OpenAPI for your project
npx tsx agents/rag/filter-openapi.ts

# 3. discover your selectors (runs against your live app)
cd automation/ui && npm install && npx playwright install --with-deps chromium
npx playwright test tests/_probe-selectors.spec.ts --headed

# 4. edit the example specs to hit real routes
$EDITOR tests/example-crud.spec.ts

# 5. run
npx playwright test
```

See [SETUP.md](./SETUP.md) for the full wizard.

## What you need to configure

| file | what to fill |
|---|---|
| `qa-harness.config.ts` | AUT base URL, auth, selector conventions, pixel diff thresholds, seed heuristics |
| `areas.config.ts` | feature areas (for coverage docs) |
| `automation/ui/fixtures/auth.ts` | the login flow (one block, ~10 lines) |
| `automation/ui/tests/example-crud.spec.ts` | replace `entity` with your real entity name + endpoint |
| `automation/api/helpers/factories.example.ts` | rename to `factories.ts`, fill in your schema |
| `.github/workflows/qa.yml` | set repo vars `APP_DOCKER_REPO`, `APP_HOSTNAME` in repo Settings → Actions → Variables |

## Assumptions

- **Playwright** for both UI and API tests
- **Mantine-style** aria labels (`action-button-add-<entity>`, `related-field-<name>`, etc.) by default — override via `selectors` config or rewrite `helpers/mantine.ts` for other frameworks
- **Token-header auth** by default — for OAuth-PKCE or cookie-session, replace `automation/api/helpers/client.ts` + the login block in `fixtures/auth.ts`
- **Docker Compose-based AUT boot** in CI — `APP_DOCKER_REPO` points at a sibling repo whose `setup.sh` boots the stack on the runner

## Harness components

```
.claude/skills/                 Reusable Claude Code skills
├── qa-coverage-loop/           Full 6-phase loop composing everything
├── ui-explore/                 DFS discovery walker skill
└── api-ui-gap/                 Coverage measurement skill

agents/rag/                     Documentation + coverage generators
├── api-ui-gap.ts               Main: diff captured SPA requests vs OpenAPI
├── build-test-graph.ts         Endpoint ↔ test graph in Obsidian
├── analyze-ui-paths.ts         Click-sequence tree
├── build-coverage-docs.ts      Feature-area coverage pages
├── render-coverage-timeline.ts CSV → markdown sparkline
└── filter-openapi.ts           Fetch OpenAPI + filter by path prefix

automation/ui/
├── helpers/checkpoint.ts       Triple baseline + pixelmatch compare
├── helpers/mantine.ts          Mantine form helpers (swap if not Mantine)
├── fixtures/auth.ts            Storage state + recorder + defect injection
├── paths/primitives.ts         waitForShell, waitLoadersGone, submitAndWaitForResponse, confirmDialog
├── scripts/build-diff-report.ts     HTML diff viewer with lightbox
├── scripts/validate-baseline.sh     Defect injection + compare
└── scripts/compare-against-main.sh  Local branch-vs-main comparison

.github/workflows/
├── qa.yml                         Parallel API + UI suite with cache, main baseline capture
└── validate-baseline-matrix.yml   Nightly defect matrix
```

## License

MIT. Rip, remix, ship.
