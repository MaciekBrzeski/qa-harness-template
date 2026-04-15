# qa-harness-template — Claude Code orchestration rules

Project-agnostic QA harness. Claude Code drives the harness; you drive Claude.
Fill in `qa-harness.config.ts` for your app, then let the agent do the rest.

## Identity

- **Claude Code** = orchestrator. Reads `docs/qa/`, `qa-harness.config.ts`, `areas.config.ts`. Runs generators, probes selectors, writes Playwright specs, runs the suite, regenerates coverage docs.
- **Optional local LLM** (any Ollama model — qwen2.5-coder, gemma, llama, etc.) = bulk generator for manual test case tables + spec drafts. If you want this loop, drop an `agents/rag/query.ts` that wraps `ollama run <model>` — not included by default.

## Rules

1. **Read the config first.** Every spec you draft must respect `qa-harness.config.ts > selectors` conventions. When a selector is not in the config, add it there instead of inlining the string.
2. **Read the vault.** `docs/qa/coverage/coverage-index.md` is the highest-level view. `docs/qa/graph/index.md` shows endpoint ⇄ test pairing. Regenerate both after any spec change via `npx tsx agents/rag/build-coverage-docs.ts`.
3. **Delegate bulk generation.** For a new spec family, prefer hand-rolling the first spec, then template the rest. Large tables + per-area draft cases are good targets for a local LLM pass.
4. **Probe before writing.** If a target panel has never been touched, write a throwaway `_probe-<panel>.spec.ts` that dumps visible aria-labels + form fields. Delete the probe once the real spec is in place. See `.claude/skills/qa-coverage-loop/SKILL.md` Phase 3 for the template.
5. **Test case IDs.** `UI-<AREA>-###` / `API-<AREA>-###`. Every Playwright `test(...)` title starts with its ID.
6. **File naming.** Alphabetical prefix controls execution order:
   - `a-` .. `h-` — setup / CRUD that creates entities
   - `i-` .. `x-` — panel-specific flows using those entities
   - `y-` — UI-driven deletion
   - `z-` — API safety-net cleanup
   - `z1-` — cross-functional flows
   - `_` — probe / discovery (excluded from coverage reports)
7. **Failure loop.** When Playwright fails, read `test-results/<test>/error-context.md`. The resolved locator is printed — tells you what the selector matched vs what you wanted.
8. **Never commit generated artefacts** with hardcoded pks / timestamps in the baseline — let CI capture them on main. Local baselines diverge from CI baselines due to font rendering; that's expected.

## Counter-patterns to refuse

- Writing a spec without running the doc generators first.
- Adding a raw click chain when a primitive or recipe fits.
- Committing `.actual.*` / `.diff.png` files (they're gitignored).
- Seeding writes via `createAuthedContext` and calling that "UI coverage" — only SPA-initiated `page.on('request')` events count.
- Changing `qa-harness.config.ts` values inline inside a spec instead of updating the config.

## When in doubt

1. Re-read `SETUP.md`.
2. Re-read `.claude/skills/qa-coverage-loop/SKILL.md`.
3. Re-read `docs/qa/coverage/coverage-index.md`.
4. Ask before destructive actions (dropping branches, force push, deleting captured baselines).
