// filter-openapi.ts — fetch an OpenAPI schema + keep only paths matching a
// prefix list. Writes data/openapi.filtered.json. Consumed by api-ui-gap.ts,
// build-test-graph.ts, analyze-ui-paths.ts, build-coverage-docs.ts.
//
// Usage:
//   npx tsx agents/rag/filter-openapi.ts
//     -- reads aut.openapiURL + aut.pathPrefixes from qa-harness.config.ts
//
//   npx tsx agents/rag/filter-openapi.ts --url <url> --prefixes /a,/b
//     -- explicit override for ad-hoc runs

import { promises as fs } from 'node:fs';
import path from 'node:path';
import config from '../../qa-harness.config';

type OpenAPIDoc = {
  openapi?: string;
  swagger?: string;
  info?: Record<string, unknown>;
  paths: Record<string, Record<string, unknown>>;
  components?: Record<string, unknown>;
  definitions?: Record<string, unknown>;
};

function parseArgs(): { url?: string; prefixes?: string[] } {
  const argv = process.argv.slice(2);
  const out: { url?: string; prefixes?: string[] } = {};
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--url' && argv[i + 1]) {
      out.url = argv[i + 1];
      i += 1;
    } else if (argv[i] === '--prefixes' && argv[i + 1]) {
      out.prefixes = argv[i + 1]!.split(',');
      i += 1;
    }
  }
  return out;
}

async function main(): Promise<void> {
  const args = parseArgs();
  const url = args.url ?? config.aut.openapiURL;
  const prefixes = args.prefixes ?? config.aut.pathPrefixes;
  if (!url) {
    console.error('no OpenAPI URL — set aut.openapiURL in qa-harness.config.ts or pass --url');
    process.exit(1);
  }
  if (prefixes.length === 0) {
    console.error('no path prefixes — set aut.pathPrefixes in qa-harness.config.ts or pass --prefixes');
    process.exit(1);
  }

  // Ensure JSON: many Django/DRF deployments default to YAML on /api/schema/.
  const urlWithFormat = url.includes('?') ? url : `${url}?format=json`;
  console.log(`[filter-openapi] fetching ${urlWithFormat}`);
  const res = await fetch(urlWithFormat, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    console.error(`fetch failed: ${res.status} ${res.statusText}`);
    process.exit(1);
  }
  const doc = (await res.json()) as OpenAPIDoc;
  if (!doc.paths) {
    console.error('OpenAPI doc has no "paths" field');
    process.exit(1);
  }

  const keptPaths: Record<string, Record<string, unknown>> = {};
  for (const [p, methods] of Object.entries(doc.paths)) {
    if (prefixes.some((prefix) => p.startsWith(prefix))) {
      keptPaths[p] = methods;
    }
  }

  const filtered: OpenAPIDoc = {
    ...doc,
    paths: keptPaths,
  };

  const outPath = path.resolve(import.meta.dirname ?? __dirname, '..', '..', 'data', 'openapi.filtered.json');
  await fs.mkdir(path.dirname(outPath), { recursive: true });
  await fs.writeFile(outPath, JSON.stringify(filtered, null, 2));

  const total = Object.keys(doc.paths).length;
  const kept = Object.keys(keptPaths).length;
  console.log(`[filter-openapi] kept ${kept} / ${total} paths matching ${prefixes.join(', ')}`);
  console.log(`[filter-openapi] wrote ${outPath}`);
}

main().catch((e: unknown) => {
  console.error(e);
  process.exit(1);
});
