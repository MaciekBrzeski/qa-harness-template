# Setup wizard

Ten steps from blank template to green CI.

## 0. Install deps in both workspaces

```bash
cd automation/ui  && npm install --legacy-peer-deps && cd ../..
cd automation/api && npm install --legacy-peer-deps && cd ../..
```

## 1. Boot your AUT locally

Your app under test needs to be reachable at `http://<hostname>/api/...`.

If you use Docker Compose, create a second repo (sibling of this one) whose
`setup.sh` boots the stack. The CI workflows check that repo out via the
`APP_DOCKER_REPO` variable. For local dev, boot however you normally do.

Map the hostname if needed:

```bash
echo "127.0.0.1 myapp.localhost" | sudo tee -a /etc/hosts
```

## 2. Fill `qa-harness.config.ts`

```ts
aut: {
  name: 'My App',
  baseURL: 'http://myapp.localhost',       // ← your URL
  openapiURL: 'http://myapp.localhost/api/schema/',
  pathPrefixes: ['/api/v1/'],              // ← keep only these when filtering
},

auth: {
  kind: 'token-header',
  tokenEndpoint: '/api/auth/token/',       // ← endpoint that accepts Basic + returns {token}
  headerFormat: (t) => `Token ${t}`,       // ← Authorization: Token <t>
  username: 'admin',                       // ← or leave as env var
  password: 'changeme',
},
```

For cookie-session or OAuth-PKCE, open `automation/api/helpers/client.ts` and
`automation/ui/fixtures/auth.ts` — both are ~50 LoC and have inline TODOs.

## 3. Discover your selectors

```bash
cd automation/ui
npx playwright test tests/_probe-selectors.spec.ts --headed
cat ../../selectors-inventory.txt
```

Cross-reference the dump with `qa-harness.config.ts > selectors.*`:

```ts
selectors: {
  navigationMenuLabel: 'navigation-menu',   // ← your shell's main nav aria-label
  loaderSelector: '.mantine-Loader-root',   // ← your spinner CSS selector
  addButtonPattern: (e) => `action-button-add-${e}`,
  rowActionMenuPattern: (n) => `row-action-menu-${n}`,
  labelConvention: {
    relatedField: 'related-field-',
    textField: 'text-field-',
    numberField: 'number-field-',
    booleanField: 'boolean-field-',
  },
},
```

If your SPA is not Mantine, either rewrite `helpers/mantine.ts` or replace
it wholesale with your own field-fill helpers. Keep the function names
stable (`fillRelatedField`, `fillTextField`, `fillNumberField`, `submitButton`)
so the example specs still compile.

## 4. Adapt the login flow

Open `automation/ui/fixtures/auth.ts`. Find the block:

```ts
await page.goto('/accounts/login/');
await page.locator('input[name="login"], input[name="username"]').first().fill(USERNAME);
await page.locator('input[name="password"]').first().fill(PASSWORD);
await page.getByRole('button', { name: /log\s*in|sign\s*in|submit/i }).first().click();
```

Replace with your form's actual route + selectors. This runs ONCE per
Playwright process — subsequent tests reuse `.auth/admin.json`.

## 5. Generate the filtered OpenAPI

```bash
npx tsx agents/rag/filter-openapi.ts
# OR with explicit args:
npx tsx agents/rag/filter-openapi.ts \
  --url https://myapp.localhost/api/schema/openapi.json \
  --prefixes /api/v1/,/api/v2/
```

Writes `data/openapi.filtered.json`. Commit this file — it is the denominator
for every coverage report.

## 6. Fill `areas.config.ts`

List one entry per business domain your suite will cover:

```ts
{
  slug: 'users',
  title: 'Users CRUD',
  description: 'Create / update / delete user accounts.',
  uiFiles: ['b-users-crud.spec.ts'],
  apiFiles: ['users-crud.spec.ts'],
  endpointPrefixes: ['/api/v1/users/'],
  manualTagKeywords: ['users', 'auth', 'profile'],
  bugIds: [],
},
```

## 7. Rename / adapt the example specs

- `automation/ui/tests/example-crud.spec.ts` → your first real CRUD spec
- `automation/ui/tests/example-cross-flow.spec.ts` → your first cross-functional flow
- `automation/api/tests/example-api-crud.spec.ts` → your first API spec
- `automation/api/helpers/factories.example.ts` → `factories.ts` with your schema

Delete the `.example` suffix so TypeScript picks them up.

## 8. Run the suite locally

```bash
cd automation/api && npx playwright test --reporter=list
cd ../ui && npx playwright test --reporter=list
```

First run should fail in a predictable way (login selectors wrong, entity
routes don't exist). Adjust the example specs until they pass, then expand.

## 9. Capture the first baseline

Once at least one CRUD spec is green:

```bash
cd automation/ui
CHECKPOINT_MODE=capture npx playwright test tests/example-crud.spec.ts
```

Commits under `automation/ui/baseline/` — these PNGs + HTML snapshots + request logs are your visual regression source of truth.

Verify the validator catches synthetic regressions:

```bash
./scripts/validate-baseline.sh buttons-magenta
xdg-open baseline/report.html
```

## 10. Wire CI

1. Push to GitHub: `git init && git add -A && git commit && gh repo create …`.
2. In repo Settings → Actions → Variables, set:
   - `APP_DOCKER_REPO` — e.g. `your-org/your-app-docker`
   - `APP_HOSTNAME` — e.g. `myapp.localhost`
3. First main push triggers `qa.yml` which:
   - Runs API + UI suites in parallel matrix
   - Captures the `baseline-main` artefact (90d retention)
   - Appends a row to `docs/qa/snapshots/coverage-timeline.csv`
4. Any non-main push downloads the latest `baseline-main` and compares.

## Troubleshooting

| symptom | fix |
|---|---|
| `npm install` fails on peer dep | add `--legacy-peer-deps` |
| login fixture hangs | inspect `.auth/admin.json` — delete if stale; check login selectors |
| every spec fails with "navigation-menu not visible" | login succeeded but shell nav has a different aria-label; update `selectors.navigationMenuLabel` |
| baseline compare fails on first run | normal — env-specific font rendering drift. Capture locally, capture in CI, use each set where appropriate |
| validator says "no baseline found" | run `CHECKPOINT_MODE=capture` on at least one spec before compare |

## Next steps once live

- Invoke `.claude/skills/qa-coverage-loop/SKILL.md` from Claude Code and iterate
- Add a third workflow for nightly validator matrix dispatch
- Extract new primitives to `automation/ui/paths/primitives.ts` when a step repeats 2+ times
