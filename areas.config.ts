// Feature-area definitions consumed by agents/rag/build-coverage-docs.ts.
// Every area becomes one page under docs/qa/coverage/<slug>.md plus one row
// in docs/qa/coverage/coverage-index.md. Keep this list aligned with the
// actual spec file names you add under automation/{ui,api}/tests/.

import type { AreaDef } from './agents/rag/types';

export const AREAS: AreaDef[] = [
  {
    slug: 'smoke-and-nav',
    title: 'Smoke & navigation',
    description: 'Shell boot, login, top-level nav, tab bar.',
    uiFiles: ['example-crud.spec.ts'],
    apiFiles: ['example-api-crud.spec.ts'],
    endpointPrefixes: ['/api/'],
    manualTagKeywords: ['smoke', 'nav', 'login'],
    bugIds: [],
  },
  {
    slug: 'crud',
    title: 'Primary entity CRUD',
    description: 'Happy-path create / read / update / delete for the primary entity.',
    uiFiles: ['example-crud.spec.ts'],
    apiFiles: ['example-api-crud.spec.ts'],
    endpointPrefixes: ['/api/v1/entity/'],
    manualTagKeywords: ['crud'],
    bugIds: [],
  },
  {
    slug: 'cross-flow',
    title: 'Cross-functional flow',
    description: 'Multi-step end-to-end flow exercising several domains in sequence.',
    uiFiles: ['example-cross-flow.spec.ts'],
    apiFiles: [],
    endpointPrefixes: [],
    manualTagKeywords: ['cross', 'flow', 'e2e'],
    bugIds: [],
  },
];

/** Sanity-check the config — every referenced spec file should exist. */
export function validate(testsRoot: string): string[] {
  const errors: string[] = [];
  for (const area of AREAS) {
    for (const f of area.uiFiles) {
      // Runtime fs.existsSync would go here; generators own the actual check.
      if (!f.endsWith('.spec.ts')) errors.push(`${area.slug}: uiFile "${f}" missing .spec.ts`);
    }
  }
  return errors;
}
